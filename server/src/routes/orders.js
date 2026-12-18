import { requireUser } from '../auth.js'
import { sql, tx } from '../db.js'
import { digits, isMobile, orderNumber, str, toInt } from '../util.js'

const ORDER_ITEMS = `
  coalesce((
    select json_agg(json_build_object(
      'id', i.id, 'productId', i.product_id, 'name', i.product_name,
      'code', i.product_code, 'unitPrice', i.unit_price, 'quantity', i.quantity
    ) order by i.id)
    from order_items i where i.order_id = o.id
  ), '[]'::json) as items
`

export default async function orderRoutes(app) {
  app.post('/api/orders', async (req, reply) => {
    const customerName = str(req.body?.customerName, 80)
    const phone = digits(req.body?.phone)
    const city = str(req.body?.city, 60)
    const notes = str(req.body?.notes, 1000)
    const items = Array.isArray(req.body?.items) ? req.body.items : []

    if (customerName.length < 3) {
      return reply.code(400).send({ error: 'نام و نام خانوادگی را کامل وارد کنید.' })
    }
    if (!isMobile(phone)) {
      return reply.code(400).send({ error: 'شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.' })
    }
    if (!city) return reply.code(400).send({ error: 'شهر را وارد کنید.' })
    if (!items.length) return reply.code(400).send({ error: 'هیچ محصولی برای ثبت سفارش انتخاب نشده است.' })

    const wanted = new Map()
    for (const item of items) {
      const id = String(item?.productId ?? '')
      const quantity = toInt(item?.quantity, 1)
      if (!id) continue
      if (quantity < 1 || quantity > 500) {
        return reply.code(400).send({ error: 'تعداد سفارش باید بین ۱ تا ۵۰۰ باشد.' })
      }
      wanted.set(id, (wanted.get(id) ?? 0) + quantity)
    }
    if (!wanted.size) return reply.code(400).send({ error: 'هیچ محصول معتبری انتخاب نشده است.' })

    const { rows: products } = await sql(
      `select id, name, code, price from products
        where id = any($1::uuid[]) and is_published`,
      [[...wanted.keys()]],
    )
    if (!products.length) {
      return reply.code(400).send({ error: 'محصولات انتخابی در دسترس نیستند.' })
    }

    let total = 0
    const lines = products.map((product) => {
      const quantity = wanted.get(product.id)
      const unitPrice = Number(product.price)
      total += unitPrice * quantity
      return { product, quantity, unitPrice }
    })

    const created = await tx(async (client) => {
      let order = null
      for (let attempt = 0; attempt < 6 && !order; attempt += 1) {
        try {
          const result = await client.query(
            `insert into orders (order_number, user_id, customer_name, phone, city, notes, total_amount)
             values ($1, $2, $3, $4, $5, $6, $7)
             returning id, order_number, total_amount, status, created_at`,
            [orderNumber(), req.user?.id ?? null, customerName, phone, city, notes, total],
          )
          order = result.rows[0]
        } catch (error) {
          if (error.code !== '23505') throw error
        }
      }
      if (!order) throw new Error('order number collision')

      for (const line of lines) {
        await client.query(
          `insert into order_items (order_id, product_id, product_name, product_code, unit_price, quantity)
           values ($1, $2, $3, $4, $5, $6)`,
          [order.id, line.product.id, line.product.name, line.product.code, line.unitPrice, line.quantity],
        )
      }
      return order
    })

    return reply.code(201).send({
      order: {
        id: created.id,
        orderNumber: created.order_number,
        totalAmount: Number(created.total_amount),
        status: created.status,
        createdAt: created.created_at,
      },
    })
  })

  app.get('/api/me/orders', { preHandler: requireUser }, async (req) => {
    const { rows } = await sql(
      `select o.id, o.order_number, o.status, o.total_amount, o.created_at, o.updated_at, ${ORDER_ITEMS}
         from orders o where o.user_id = $1 order by o.created_at desc`,
      [req.user.id],
    )
    return { orders: rows }
  })

  app.get('/api/me/orders/:orderNumber', { preHandler: requireUser }, async (req, reply) => {
    const { rows } = await sql(
      `select o.*, ${ORDER_ITEMS} from orders o
        where o.order_number = $1 and o.user_id = $2`,
      [String(req.params.orderNumber), req.user.id],
    )
    if (!rows[0]) return reply.code(404).send({ error: 'سفارش مورد نظر یافت نشد.' })
    return { order: rows[0] }
  })
}
