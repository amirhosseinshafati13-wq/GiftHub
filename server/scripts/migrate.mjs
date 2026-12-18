import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const here = path.dirname(fileURLToPath(import.meta.url))
const migrationsDir = path.join(here, '..', 'migrations')

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

async function waitForDatabase() {
  for (let attempt = 1; attempt <= 30; attempt += 1) {
    try {
      await pool.query('select 1')
      return
    } catch (error) {
      if (attempt === 30) throw error
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  }
}

async function main() {
  await waitForDatabase()
  await pool.query(`create table if not exists schema_migrations (
    name text primary key, applied_at timestamptz not null default now()
  )`)

  const files = (await readdir(migrationsDir)).filter((file) => file.endsWith('.sql')).sort()
  for (const file of files) {
    const { rowCount } = await pool.query('select 1 from schema_migrations where name = $1', [file])
    if (rowCount) continue
    const sqlText = await readFile(path.join(migrationsDir, file), 'utf8')
    const client = await pool.connect()
    try {
      await client.query('begin')
      await client.query(sqlText)
      await client.query('insert into schema_migrations (name) values ($1)', [file])
      await client.query('commit')
      console.log(`[migrate] applied ${file}`)
    } catch (error) {
      await client.query('rollback')
      throw error
    } finally {
      client.release()
    }
  }
  await pool.end()
}

main().catch((error) => {
  console.error('[migrate] failed', error)
  process.exit(1)
})
