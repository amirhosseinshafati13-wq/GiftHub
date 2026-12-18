import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { sql } from './db.js'

const SECRET = process.env.JWT_SECRET || 'dev-only-insecure-secret'
export const COOKIE_NAME = 'amiran_session'
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: false,
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
}

export const hashPassword = (password) => bcrypt.hash(password, 10)
export const verifyPassword = (password, hash) => bcrypt.compare(password, hash)

export function setSession(reply, user) {
  const token = jwt.sign({ sub: user.id, role: user.role }, SECRET, { expiresIn: '30d' })
  reply.setCookie(COOKIE_NAME, token, COOKIE_OPTIONS)
}

export function clearSession(reply) {
  reply.clearCookie(COOKIE_NAME, { path: '/' })
}

export function publicUser(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  }
}

/** Loads the session user (if any) onto the request. */
export async function attachUser(req) {
  req.user = null
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) return
  try {
    const payload = jwt.verify(token, SECRET)
    const { rows } = await sql(
      'select id, name, phone, email, role, created_at from users where id = $1',
      [payload.sub],
    )
    req.user = rows[0] || null
  } catch {
    req.user = null
  }
}

export async function requireUser(req, reply) {
  if (!req.user) return reply.code(401).send({ error: 'برای ادامه باید وارد حساب خود شوید.' })
}

export async function requireAdmin(req, reply) {
  if (!req.user) return reply.code(401).send({ error: 'دسترسی نیازمند ورود مدیر است.' })
  if (req.user.role !== 'admin') {
    return reply.code(403).send({ error: 'این بخش فقط برای مدیر سایت در دسترس است.' })
  }
}
