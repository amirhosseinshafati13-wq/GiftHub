import { sql } from '../db.js'
import { digits, isMobile, str } from '../util.js'

export default async function contactRoutes(app) {
  app.post('/api/contact', async (req, reply) => {
    const name = str(req.body?.name, 80)
    const phone = digits(req.body?.phone)
    const subject = str(req.body?.subject, 120)
    const message = str(req.body?.message, 2000)

    if (name.length < 3) return reply.code(400).send({ error: 'نام خود را کامل وارد کنید.' })
    if (!isMobile(phone)) return reply.code(400).send({ error: 'شماره موبایل معتبر نیست.' })
    if (!subject) return reply.code(400).send({ error: 'موضوع پیام را وارد کنید.' })
    if (message.length < 10) return reply.code(400).send({ error: 'متن پیام باید حداقل ۱۰ کاراکتر باشد.' })

    await sql(
      'insert into contact_messages (name, phone, subject, message) values ($1, $2, $3, $4)',
      [name, phone, subject, message],
    )
    return reply.code(201).send({ ok: true })
  })
}
