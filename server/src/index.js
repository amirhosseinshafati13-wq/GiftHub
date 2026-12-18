import Fastify from 'fastify'
import cookie from '@fastify/cookie'
import multipart from '@fastify/multipart'
import fastifyStatic from '@fastify/static'
import { mkdir } from 'node:fs/promises'
import { attachUser } from './auth.js'
import { pool } from './db.js'
import adminRoutes from './routes/admin.js'
import authRoutes from './routes/auth.js'
import catalogRoutes from './routes/catalog.js'
import contactRoutes from './routes/contact.js'
import orderRoutes from './routes/orders.js'

const PORT = Number(process.env.PORT || 8000)
const HOST = process.env.HOST || '0.0.0.0'
const UPLOAD_DIR = process.env.UPLOAD_DIR || '/app/uploads'

const app = Fastify({ logger: { level: process.env.LOG_LEVEL || 'info' }, trustProxy: true })

await mkdir(UPLOAD_DIR, { recursive: true })

await app.register(cookie)
await app.register(multipart, {
  limits: {
    fileSize: Number(process.env.UPLOAD_MAX_BYTES || 12582912),
    files: 12,
  },
})
await app.register(fastifyStatic, { root: UPLOAD_DIR, prefix: '/uploads/' })

app.addHook('preHandler', attachUser)

app.setErrorHandler((error, req, reply) => {
  if (error.validation) {
    return reply.code(400).send({ error: 'اطلاعات ارسالی معتبر نیست.' })
  }
  if (error.statusCode && error.statusCode < 500) {
    return reply.code(error.statusCode).send({ error: error.message })
  }
  req.log.error({ err: error }, 'request failed')
  return reply.code(500).send({ error: 'خطای غیرمنتظره در سرور. لطفاً دوباره تلاش کنید.' })
})

await app.register(authRoutes)
await app.register(catalogRoutes)
await app.register(orderRoutes)
await app.register(contactRoutes)
await app.register(adminRoutes)

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await app.close()
    await pool.end()
    process.exit(0)
  })
}

try {
  await app.listen({ port: PORT, host: HOST })
} catch (error) {
  app.log.error(error)
  process.exit(1)
}
