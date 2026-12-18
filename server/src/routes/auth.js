import {
  clearSession,
  hashPassword,
  publicUser,
  requireUser,
  setSession,
  verifyPassword,
} from '../auth.js'
import { sql } from '../db.js'
import { digits, isMobile, str } from '../util.js'

export default async function authRoutes(app) {
  app.post('/api/auth/register', async (req, reply) => {
    const name = str(req.body?.name, 80)
    const phone = digits(req.body?.phone)
    const email = str(req.body?.email, 160).toLowerCase()
    const password = String(req.body?.password ?? '')

    if (name.length < 3) return reply.code(400).send({ error: 'نام و نام خانوادگی را کامل وارد کنید.' })
    if (!isMobile(phone)) return reply.code(400).send({ error: 'شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.' })
    if (password.length < 6) return reply.code(400).send({ error: 'رمز عبور باید حداقل ۶ کاراکتر باشد.' })

    const exists = await sql('select id from users where phone = $1', [phone])
    if (exists.rowCount) {
      return reply.code(409).send({ error: 'این شماره موبایل قبلاً ثبت شده است. وارد شوید.' })
    }
    if (email) {
      const emailTaken = await sql('select id from users where lower(email) = $1', [email])
      if (emailTaken.rowCount) return reply.code(409).send({ error: 'این ایمیل قبلاً ثبت شده است.' })
    }

    const { rows } = await sql(
      `insert into users (name, phone, email, password_hash, role)
       values ($1, $2, $3, $4, 'customer')
       returning id, name, phone, email, role, created_at`,
      [name, phone, email || null, await hashPassword(password)],
    )
    setSession(reply, rows[0])
    return { user: publicUser(rows[0]) }
  })

  app.post('/api/auth/login', async (req, reply) => {
    const identifier = str(req.body?.identifier, 160)
    const password = String(req.body?.password ?? '')
    if (!identifier || !password) {
      return reply.code(400).send({ error: 'شماره موبایل و رمز عبور را وارد کنید.' })
    }

    const phone = digits(identifier)
    const { rows } = await sql(
      `select * from users where phone = $1 or lower(coalesce(email, '')) = lower($2) limit 1`,
      [phone, identifier],
    )
    const user = rows[0]
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return reply.code(401).send({ error: 'شماره موبایل یا رمز عبور نادرست است.' })
    }
    setSession(reply, user)
    return { user: publicUser(user) }
  })

  app.post('/api/auth/logout', async (_req, reply) => {
    clearSession(reply)
    return { ok: true }
  })

  app.get('/api/auth/me', async (req) => ({ user: publicUser(req.user) }))

  app.patch('/api/auth/me', { preHandler: requireUser }, async (req, reply) => {
    const name = str(req.body?.name, 80)
    const phone = digits(req.body?.phone)
    const email = str(req.body?.email, 160).toLowerCase()
    const password = String(req.body?.password ?? '')

    if (name.length < 3) return reply.code(400).send({ error: 'نام و نام خانوادگی را کامل وارد کنید.' })
    if (!isMobile(phone)) return reply.code(400).send({ error: 'شماره موبایل معتبر نیست.' })
    if (password && password.length < 6) {
      return reply.code(400).send({ error: 'رمز عبور جدید باید حداقل ۶ کاراکتر باشد.' })
    }

    const clash = await sql('select id from users where phone = $1 and id <> $2', [phone, req.user.id])
    if (clash.rowCount) return reply.code(409).send({ error: 'این شماره موبایل برای حساب دیگری ثبت شده است.' })

    const { rows } = await sql(
      `update users
          set name = $1,
              phone = $2,
              email = nullif($3, ''),
              password_hash = case when $4 = '' then password_hash else $4 end
        where id = $5
        returning id, name, phone, email, role, created_at`,
      [name, phone, email, password ? await hashPassword(password) : '', req.user.id],
    )
    return { user: publicUser(rows[0]) }
  })
}
