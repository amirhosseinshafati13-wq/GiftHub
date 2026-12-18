import { sql } from '../db.js'
import { getSettings } from '../settings.js'
import { toInt, toNumber } from '../util.js'

export const PRODUCT_SELECT = `
  select p.id, p.slug, p.code, p.name, p.category_id, p.stone_type, p.color, p.price, p.price_unit,
         p.dimensions, p.thickness, p.finish, p.application, p.stock_status, p.stock_quantity,
         p.short_description, p.description, p.specifications, p.is_featured, p.is_published,
         p.views, p.created_at, p.updated_at,
         c.name as category_name, c.slug as category_slug,
         coalesce((
           select json_agg(pi.url order by pi.sort_order, pi.id)
           from product_images pi where pi.product_id = p.id
         ), '[]'::json) as images
    from products p
    left join categories c on c.id = p.category_id
`

const SORTS = {
  newest: 'p.created_at desc',
  'price-asc': 'p.price asc',
  'price-desc': 'p.price desc',
  popular: 'p.views desc, p.created_at desc',
}

export function buildProductFilters(query, { publishedOnly = true } = {}) {
  const conditions = []
  const params = []

  if (publishedOnly) conditions.push('p.is_published = true')

  const search = String(query.search ?? '').trim()
  if (search) {
    params.push(`%${search}%`)
    const p = `$${params.length}`
    conditions.push(
      `(p.name ilike ${p} or p.code ilike ${p} or p.stone_type ilike ${p} or p.color ilike ${p}
        or p.application ilike ${p} or p.finish ilike ${p} or p.short_description ilike ${p}
        or p.description ilike ${p} or coalesce(c.name, '') ilike ${p})`,
    )
  }

  const add = (value, expression) => {
    if (value === undefined || value === null || value === '') return
    params.push(value)
    conditions.push(expression.replace('?', `$${params.length}`))
  }

  add(String(query.category ?? '').trim(), 'c.slug = ?')
  add(String(query.color ?? '').trim(), 'p.color = ?')
  add(String(query.stoneType ?? '').trim(), 'p.stone_type = ?')
  add(String(query.application ?? '').trim(), 'p.application = ?')
  add(String(query.finish ?? '').trim(), 'p.finish = ?')

  const minPrice = toNumber(query.minPrice, 0)
  if (minPrice > 0) {
    params.push(minPrice)
    conditions.push(`p.price >= $${params.length}`)
  }
  const maxPrice = toNumber(query.maxPrice, 0)
  if (maxPrice > 0) {
    params.push(maxPrice)
    conditions.push(`p.price <= $${params.length}`)
  }

  if (String(query.inStock ?? '') === '1') {
    conditions.push(`p.stock_status in ('in_stock', 'low_stock')`)
  }
  if (String(query.featured ?? '') === '1') conditions.push('p.is_featured = true')

  return { where: conditions.length ? `where ${conditions.join(' and ')}` : '', params }
}

export default async function catalogRoutes(app) {
  app.get('/api/health', async () => {
    await sql('select 1')
    return { ok: true, service: 'amiran-api' }
  })

  app.get('/api/settings', async () => ({ settings: await getSettings() }))

  app.get('/api/categories', async () => {
    const { rows } = await sql(
      `select c.id, c.slug, c.name, c.description, c.image_url, c.sort_order,
              (select count(*) from products p where p.category_id = c.id and p.is_published)::int as product_count
         from categories c
        order by c.sort_order asc, c.name asc`,
    )
    return { categories: rows }
  })

  app.get('/api/products', async (req) => {
    const page = Math.max(1, toInt(req.query.page, 1))
    const limit = Math.min(48, Math.max(1, toInt(req.query.limit, 12)))
    const sort = SORTS[String(req.query.sort ?? 'newest')] || SORTS.newest
    const { where, params } = buildProductFilters(req.query)

    const countResult = await sql(
      `select count(*)::int as total from products p left join categories c on c.id = p.category_id ${where}`,
      params,
    )
    const total = countResult.rows[0].total

    const { rows } = await sql(
      `${PRODUCT_SELECT} ${where} order by ${sort} limit ${limit} offset ${(page - 1) * limit}`,
      params,
    )

    return {
      items: rows,
      total,
      page,
      limit,
      pages: Math.max(1, Math.ceil(total / limit)),
    }
  })

  app.get('/api/products/filters', async () => {
    const [colors, types, applications, finishes, price] = await Promise.all([
      sql(`select distinct color from products where is_published and color <> '' order by color`),
      sql(`select distinct stone_type from products where is_published and stone_type <> '' order by stone_type`),
      sql(`select distinct application from products where is_published and application <> '' order by application`),
      sql(`select distinct finish from products where is_published and finish <> '' order by finish`),
      sql(`select coalesce(min(price), 0)::bigint as min, coalesce(max(price), 0)::bigint as max
             from products where is_published`),
    ])
    return {
      colors: colors.rows.map((r) => r.color),
      stoneTypes: types.rows.map((r) => r.stone_type),
      applications: applications.rows.map((r) => r.application),
      finishes: finishes.rows.map((r) => r.finish),
      price: { min: Number(price.rows[0].min), max: Number(price.rows[0].max) },
    }
  })

  app.get('/api/products/:slug', async (req, reply) => {
    const key = String(req.params.slug)
    const { rows } = await sql(
      `${PRODUCT_SELECT} where (p.slug = $1 or p.code = $1) and p.is_published limit 1`,
      [key],
    )
    const product = rows[0]
    if (!product) return reply.code(404).send({ error: 'محصول مورد نظر یافت نشد.' })

    await sql('update products set views = views + 1 where id = $1', [product.id])

    const related = await sql(
      `${PRODUCT_SELECT}
        where p.is_published and p.id <> $1
          and ($2::uuid is null or p.category_id = $2::uuid)
        order by p.is_featured desc, p.views desc limit 4`,
      [product.id, product.category_id],
    )

    return { product, related: related.rows }
  })

  app.get('/api/projects', async () => {
    const { rows } = await sql(
      `select id, title, subtitle, image_url, description, sort_order
         from projects where is_published order by sort_order asc, created_at desc`,
    )
    return { projects: rows }
  })

  app.get('/api/testimonials', async () => {
    const { rows } = await sql(
      `select id, customer_name, avatar_url, rating, content
         from testimonials where is_published order by sort_order asc, created_at desc`,
    )
    return { testimonials: rows }
  })
}
