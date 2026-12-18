import { randomUUID } from 'node:crypto'
import { createWriteStream } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
import { requireAdmin } from '../auth.js'
import { sql, tx } from '../db.js'
import { getSettings, saveSettings } from '../settings.js'
import {
  imageList,
  slugify,
  specificationList,
  str,
  toInt,
} from '../util.js'

const UPLOAD_DIR = process.env.UPLOAD_DIR || '/app/uploads'
const MAX_BYTES = Number(process.env.UPLOAD_MAX_BYTES || 12582912)
const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
}
const STOCK_STATUSES = ['in_stock', 'low_stock', 'on_order', 'out_of_stock']
const ORDER_STATUSES = ['new', 'reviewing', 'confirmed', 'preparing', 'completed', 'cancelled']

const ORDER_ITEMS = `
  coalesce((
    select json_agg(json_build_object(
      'id', i.id, 'productId', i.product_id, 'name', i.product_name,
      'code', i.product_code, 'unitPrice', i.unit_price, 'quantity', i.quantity
    ) order by i.id)
    from order_items i where i.order_id = o.id
  ), '[]'::json) as items
`

async function uniqueSlug(table, base, excludeId = null) {
  const root = slugify(base)
  for (let i = 0; i < 30; i += 1) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`
    const { rowCount } = await sql(
      `select 1 from ${table} where slug = $1 and ($2::uuid is null or id <> $2::uuid)`,
      [candidate, excludeId],
    )
    if (!rowCount) return candidate
  }
  return `${root}-${Date.now()}`
}

function productPayload(body) {
  return {
    name: str(body?.name, 160),
    code: str(body?.code, 40),
    categoryId: body?.categoryId ? String(body.categoryId) : null,
    stoneType: str(body?.stoneType, 60),
    color: str(body?.color, 60),
    price: Math.max(0, toInt(body?.price, 0)),
    priceUnit: str(body?.priceUnit, 40) || 'متر مربع',
    dimensions: str(body?.dimensions, 60),
    thickness: str(body?.thickness, 40),
    finish: str(body?.finish, 60),
    application: str(body?.application, 80),
    stockStatus: STOCK_STATUSES.includes(body?.stockStatus) ? body.stockStatus : 'in_stock',
    stockQuantity: Math.max(0, toInt(body?.stockQuantity, 0)),
    shortDescription: str(body?.shortDescription, 300),
    description: str(body?.description, 4000),
    specifications: specificationList(body?.specifications),
    isFeatured: Boolean(body?.isFeatured),
    isPublished: body?.isPublished !== false,
    images: imageList(body?.images),
  }
}

export default async function adminRoutes(app) {
  app.addHook('preHandler', requireAdmin)

  app.get('/api/admin/stats', async () => {
    const [counters, byStatus, monthly, topProducts, recentOrders] = await Promise.all([
      sql(`select
             (select count(*) from products)::int as products,
             (select count(*) from categories)::int as categories,
             (select count(*) from orders)::int as orders,
             (select count(*) from orders where status = 'new')::int as new_orders,
             (select count(*) from orders where status in ('reviewing', 'confirmed', 'preparing'))::int as pending_orders,
             (select count(*) from orders where status = 'completed')::int as completed_orders,
             (select count(*) from users where role = 'customer')::int as customers,
             (select count(*) from contact_messages where is_read = false)::int as unread_messages,
             (select coalesce(sum(total_amount), 0) from orders where status <> 'cancelled')::bigint as revenue`),
      sql(`select status, count(*)::int as count from orders group by status`),
      sql(`select to_char(date_trunc('month', created_at), 'YYYY-MM') as month,
                  count(*)::int as count,
                  coalesce(sum(total_amount), 0)::bigint as total
             from orders
            where created_at >= date_trunc('month', now()) - interval '5 months'
            group by 1 order by 1`),
      sql(`select i.product_name as name, sum(i.quantity)::int as quantity,
                  coalesce(sum(i.unit_price * i.quantity), 0)::bigint as total
             from order_items i join orders o on o.id = i.order_id
            where o.status <> 'cancelled'
            group by i.product_name order by quantity desc, total desc limit 5`),
      sql(`select o.id, o.order_number, o.customer_name, o.phone, o.status, o.total_amount, o.created_at,
                  ${ORDER_ITEMS}
             from orders o order by o.created_at desc limit 6`),
    ])

    return {
      counters: counters.rows[0],
      byStatus: byStatus.rows,
      monthly: monthly.rows,
      topProducts: topProducts.rows,
      recentOrders: recentOrders.rows,
    }
  })

  // ---------- products ----------
  app.get('/api/admin/products', async (req) => {
    const search = str(req.query.search, 120)
    const params = []
    let where = ''
    if (search) {
      params.push(`%${search}%`)
      where = `where (p.name ilike $1 or p.code ilike $1 or coalesce(c.name, '') ilike $1)`
    }
    const { rows } = await sql(
      `select p.id, p.slug, p.code, p.name, p.category_id, p.stone_type, p.color, p.price, p.price_unit,
              p.dimensions, p.thickness, p.finish, p.application, p.stock_status, p.stock_quantity,
              p.short_description, p.description, p.specifications, p.is_featured, p.is_published,
              p.views, p.created_at, p.updated_at,
              c.name as category_name, c.slug as category_slug,
              coalesce((
                select json_agg(pi.url order by pi.sort_order, pi.id)
                from product_images pi where pi.product_id = p.id
              ), '[]'::json) as images
         from products p left join categories c on c.id = p.category_id
         ${where}
        order by p.created_at desc limit 300`,
      params,
    )
    return { products: rows }
  })

  app.get('/api/admin/products/:id', async (req, reply) => {
    const { rows } = await sql(
      `select p.*, coalesce((
          select json_agg(pi.url order by pi.sort_order, pi.id)
          from product_images pi where pi.product_id = p.id
        ), '[]'::json) as images
         from products p where p.id = $1`,
      [String(req.params.id)],
    )
    if (!rows[0]) return reply.code(404).send({ error: 'محصول یافت نشد.' })
    return { product: rows[0] }
  })

  app.post('/api/admin/products', async (req, reply) => {
    const data = productPayload(req.body)
    if (data.name.length < 2) return reply.code(400).send({ error: 'نام محصول را وارد کنید.' })
    if (!data.code) return reply.code(400).send({ error: 'کد محصول را وارد کنید.' })

    const codeTaken = await sql('select 1 from products where code = $1', [data.code])
    if (codeTaken.rowCount) return reply.code(409).send({ error: 'این کد محصول قبلاً استفاده شده است.' })

    const slug = await uniqueSlug('products', data.name)
    const product = await tx(async (client) => {
      const { rows } = await client.query(
        `insert into products (slug, code, name, category_id, stone_type, color, price, price_unit,
             dimensions, thickness, finish, application, stock_status, stock_quantity,
             short_description, description, specifications, is_featured, is_published)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17::jsonb,$18,$19)
         returning *`,
        [
          slug, data.code, data.name, data.categoryId, data.stoneType, data.color, data.price,
          data.priceUnit, data.dimensions, data.thickness, data.finish, data.application,
          data.stockStatus, data.stockQuantity, data.shortDescription, data.description,
          JSON.stringify(data.specifications), data.isFeatured, data.isPublished,
        ],
      )
      for (const [index, url] of data.images.entries()) {
        await client.query(
          'insert into product_images (product_id, url, sort_order) values ($1, $2, $3)',
          [rows[0].id, url, index],
        )
      }
      return rows[0]
    })

    return reply.code(201).send({ product: { ...product, images: data.images } })
  })

  app.patch('/api/admin/products/:id', async (req, reply) => {
    const id = String(req.params.id)
    const existing = await sql('select id from products where id = $1', [id])
    if (!existing.rowCount) return reply.code(404).send({ error: 'محصول یافت نشد.' })

    const data = productPayload(req.body)
    if (data.name.length < 2) return reply.code(400).send({ error: 'نام محصول را وارد کنید.' })
    if (!data.code) return reply.code(400).send({ error: 'کد محصول را وارد کنید.' })

    const codeTaken = await sql('select 1 from products where code = $1 and id <> $2', [data.code, id])
    if (codeTaken.rowCount) return reply.code(409).send({ error: 'این کد محصول قبلاً استفاده شده است.' })

    const slug = await uniqueSlug('products', data.name, id)
    const product = await tx(async (client) => {
      const { rows } = await client.query(
        `update products set slug=$2, code=$3, name=$4, category_id=$5, stone_type=$6, color=$7,
             price=$8, price_unit=$9, dimensions=$10, thickness=$11, finish=$12, application=$13,
             stock_status=$14, stock_quantity=$15, short_description=$16, description=$17,
             specifications=$18::jsonb, is_featured=$19, is_published=$20, updated_at=now()
         where id=$1 returning *`,
        [
          id, slug, data.code, data.name, data.categoryId, data.stoneType, data.color, data.price,
          data.priceUnit, data.dimensions, data.thickness, data.finish, data.application,
          data.stockStatus, data.stockQuantity, data.shortDescription, data.description,
          JSON.stringify(data.specifications), data.isFeatured, data.isPublished,
        ],
      )
      await client.query('delete from product_images where product_id = $1', [id])
      for (const [index, url] of data.images.entries()) {
        await client.query(
          'insert into product_images (product_id, url, sort_order) values ($1, $2, $3)',
          [id, url, index],
        )
      }
      return rows[0]
    })

    return { product: { ...product, images: data.images } }
  })

  app.delete('/api/admin/products/:id', async (req) => {
    await sql('delete from products where id = $1', [String(req.params.id)])
    return { ok: true }
  })

  // ---------- uploads ----------
  app.post('/api/admin/upload', async (req, reply) => {
    if (!req.isMultipart()) return reply.code(400).send({ error: 'فایلی ارسال نشده است.' })
    await mkdir(UPLOAD_DIR, { recursive: true })
    const urls = []
    for await (const part of req.parts()) {
      if (part.type !== 'file') continue
      const extension = ALLOWED_TYPES[part.mimetype]
      if (!extension) {
        part.file.resume()
        continue
      }
      const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.${extension}`
      await pipeline(part.file, createWriteStream(path.join(UPLOAD_DIR, filename)))
      urls.push(`/uploads/${filename}`)
    }
    if (!urls.length) {
      return reply.code(400).send({ error: 'فرمت تصویر باید JPG، PNG، WEBP یا AVIF باشد.' })
    }
    return { urls }
  })

  // ---------- categories ----------
  app.get('/api/admin/categories', async () => {
    const { rows } = await sql(
      `select c.*, (select count(*) from products p where p.category_id = c.id)::int as product_count
         from categories c order by c.sort_order asc, c.name asc`,
    )
    return { categories: rows }
  })

  app.post('/api/admin/categories', async (req, reply) => {
    const name = str(req.body?.name, 80)
    if (name.length < 2) return reply.code(400).send({ error: 'نام دسته‌بندی را وارد کنید.' })
    const slug = await uniqueSlug('categories', str(req.body?.slug, 80) || name)
    const { rows } = await sql(
      `insert into categories (slug, name, description, image_url, sort_order)
       values ($1, $2, $3, $4, $5) returning *`,
      [
        slug,
        name,
        str(req.body?.description, 400),
        str(req.body?.imageUrl, 500),
        toInt(req.body?.sortOrder, 0),
      ],
    )
    return reply.code(201).send({ category: rows[0] })
  })

  app.patch('/api/admin/categories/:id', async (req, reply) => {
    const id = String(req.params.id)
    const name = str(req.body?.name, 80)
    if (name.length < 2) return reply.code(400).send({ error: 'نام دسته‌بندی را وارد کنید.' })
    const slug = await uniqueSlug('categories', str(req.body?.slug, 80) || name, id)
    const { rows } = await sql(
      `update categories set slug=$2, name=$3, description=$4, image_url=$5, sort_order=$6
        where id=$1 returning *`,
      [
        id,
        slug,
        name,
        str(req.body?.description, 400),
        str(req.body?.imageUrl, 500),
        toInt(req.body?.sortOrder, 0),
      ],
    )
    if (!rows[0]) return reply.code(404).send({ error: 'دسته‌بندی یافت نشد.' })
    return { category: rows[0] }
  })

  app.delete('/api/admin/categories/:id', async (req) => {
    await sql('delete from categories where id = $1', [String(req.params.id)])
    return { ok: true }
  })

  // ---------- orders ----------
  app.get('/api/admin/orders', async (req) => {
    const status = str(req.query.status, 20)
    const search = str(req.query.search, 120)
    const params = []
    const conditions = []
    if (ORDER_STATUSES.includes(status)) {
      params.push(status)
      conditions.push(`o.status = $${params.length}`)
    }
    if (search) {
      params.push(`%${search}%`)
      conditions.push(`(o.order_number ilike $${params.length} or o.customer_name ilike $${params.length} or o.phone ilike $${params.length})`)
    }
    const where = conditions.length ? `where ${conditions.join(' and ')}` : ''
    const { rows } = await sql(
      `select o.*, ${ORDER_ITEMS}
         from orders o ${where}
        order by o.created_at desc limit 300`,
      params,
    )
    return { orders: rows }
  })

  app.patch('/api/admin/orders/:id', async (req, reply) => {
    const id = String(req.params.id)
    const status = str(req.body?.status, 20)
    const adminNotes = str(req.body?.adminNotes, 2000)
    if (status && !ORDER_STATUSES.includes(status)) {
      return reply.code(400).send({ error: 'وضعیت سفارش معتبر نیست.' })
    }
    const { rows } = await sql(
      `update orders set
          status = case when $2 = '' then status else $2 end,
          admin_notes = $3,
          updated_at = now()
        where id = $1
        returning id, order_number, status, admin_notes, updated_at`,
      [id, status, adminNotes],
    )
    if (!rows[0]) return reply.code(404).send({ error: 'سفارش یافت نشد.' })
    return { order: rows[0] }
  })

  // ---------- customers ----------
  app.get('/api/admin/customers', async () => {
    const { rows } = await sql(
      `select u.id, u.name, u.phone, u.email, u.created_at,
              (select count(*) from orders o where o.user_id = u.id)::int as order_count,
              (select coalesce(sum(o.total_amount), 0) from orders o
                where o.user_id = u.id and o.status <> 'cancelled')::bigint as total_spent,
              (select max(o.created_at) from orders o where o.user_id = u.id) as last_order_at
         from users u where u.role = 'customer'
        order by u.created_at desc limit 500`,
    )
    return { customers: rows }
  })

  // ---------- contact messages ----------
  app.get('/api/admin/messages', async () => {
    const { rows } = await sql(
      'select * from contact_messages order by created_at desc limit 300',
    )
    return { messages: rows }
  })

  app.patch('/api/admin/messages/:id', async (req) => {
    const { rows } = await sql(
      'update contact_messages set is_read = $2 where id = $1 returning *',
      [String(req.params.id), Boolean(req.body?.isRead)],
    )
    return { message: rows[0] ?? null }
  })

  app.delete('/api/admin/messages/:id', async (req) => {
    await sql('delete from contact_messages where id = $1', [String(req.params.id)])
    return { ok: true }
  })

  // ---------- testimonials ----------
  app.get('/api/admin/testimonials', async () => {
    const { rows } = await sql(
      'select * from testimonials order by sort_order asc, created_at desc',
    )
    return { testimonials: rows }
  })

  app.post('/api/admin/testimonials', async (req, reply) => {
    const customerName = str(req.body?.customerName, 80)
    const content = str(req.body?.content, 600)
    if (customerName.length < 2 || content.length < 5) {
      return reply.code(400).send({ error: 'نام مشتری و متن نظر را کامل وارد کنید.' })
    }
    const { rows } = await sql(
      `insert into testimonials (customer_name, avatar_url, rating, content, is_published, sort_order)
       values ($1, $2, $3, $4, $5, $6) returning *`,
      [
        customerName,
        str(req.body?.avatarUrl, 500),
        Math.min(5, Math.max(1, toInt(req.body?.rating, 5))),
        content,
        req.body?.isPublished !== false,
        toInt(req.body?.sortOrder, 0),
      ],
    )
    return reply.code(201).send({ testimonial: rows[0] })
  })

  app.patch('/api/admin/testimonials/:id', async (req, reply) => {
    const customerName = str(req.body?.customerName, 80)
    const content = str(req.body?.content, 600)
    if (customerName.length < 2 || content.length < 5) {
      return reply.code(400).send({ error: 'نام مشتری و متن نظر را کامل وارد کنید.' })
    }
    const { rows } = await sql(
      `update testimonials set customer_name=$2, avatar_url=$3, rating=$4, content=$5,
              is_published=$6, sort_order=$7 where id=$1 returning *`,
      [
        String(req.params.id),
        customerName,
        str(req.body?.avatarUrl, 500),
        Math.min(5, Math.max(1, toInt(req.body?.rating, 5))),
        content,
        req.body?.isPublished !== false,
        toInt(req.body?.sortOrder, 0),
      ],
    )
    if (!rows[0]) return reply.code(404).send({ error: 'نظر یافت نشد.' })
    return { testimonial: rows[0] }
  })

  app.delete('/api/admin/testimonials/:id', async (req) => {
    await sql('delete from testimonials where id = $1', [String(req.params.id)])
    return { ok: true }
  })

  // ---------- projects ----------
  app.get('/api/admin/projects', async () => {
    const { rows } = await sql('select * from projects order by sort_order asc, created_at desc')
    return { projects: rows }
  })

  app.post('/api/admin/projects', async (req, reply) => {
    const title = str(req.body?.title, 120)
    if (title.length < 2) return reply.code(400).send({ error: 'عنوان پروژه را وارد کنید.' })
    const { rows } = await sql(
      `insert into projects (title, subtitle, image_url, description, sort_order, is_published)
       values ($1, $2, $3, $4, $5, $6) returning *`,
      [
        title,
        str(req.body?.subtitle, 160),
        str(req.body?.imageUrl, 500),
        str(req.body?.description, 1200),
        toInt(req.body?.sortOrder, 0),
        req.body?.isPublished !== false,
      ],
    )
    return reply.code(201).send({ project: rows[0] })
  })

  app.patch('/api/admin/projects/:id', async (req, reply) => {
    const title = str(req.body?.title, 120)
    if (title.length < 2) return reply.code(400).send({ error: 'عنوان پروژه را وارد کنید.' })
    const { rows } = await sql(
      `update projects set title=$2, subtitle=$3, image_url=$4, description=$5,
              sort_order=$6, is_published=$7 where id=$1 returning *`,
      [
        String(req.params.id),
        title,
        str(req.body?.subtitle, 160),
        str(req.body?.imageUrl, 500),
        str(req.body?.description, 1200),
        toInt(req.body?.sortOrder, 0),
        req.body?.isPublished !== false,
      ],
    )
    if (!rows[0]) return reply.code(404).send({ error: 'پروژه یافت نشد.' })
    return { project: rows[0] }
  })

  app.delete('/api/admin/projects/:id', async (req) => {
    await sql('delete from projects where id = $1', [String(req.params.id)])
    return { ok: true }
  })

  // ---------- website content ----------
  app.get('/api/admin/settings', async () => ({ settings: await getSettings() }))

  app.put('/api/admin/settings', async (req) => ({
    settings: await saveSettings(req.body?.settings ?? req.body ?? {}),
  }))
}
