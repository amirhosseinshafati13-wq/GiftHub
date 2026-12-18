# AMIRAN STONE — working notes for agents

Two websites, one application, one database:

| URL | What it is |
| --- | --- |
| `/` | Customer storefront (React, RTL Persian) |
| `/admin` | Administrator website (protected, same design system) |

## Run it

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

| Service | Role |
| --- | --- |
| `db` | PostgreSQL 16, named volume `pgdata` |
| `api` | Fastify API in `server/`, port 8000, **not published** |
| `web` | Vite dev server in `web/`, host port 3000, proxies `/api` and `/uploads` to `api` |

Single public origin on purpose: sessions are `httpOnly` cookies, so the browser must talk
to the API through the same origin as the pages. Anything that must reach the API directly
(`curl`, tests) goes through `http://localhost:3000/api/...` or
`docker compose exec api ...`.

The storefront (`web/`) and admin (`web/src/pages/admin`) share `web/src/styles/base.css`;
`storefront.css` and `admin.css` only add layout on top of it.

## Things that are not obvious

- **Migrations and seed run on every boot** from the `api` command in the compose file
  (`server/scripts/migrate.mjs`, `server/scripts/seed.mjs`). Migrations are tracked in
  `schema_migrations`; the seed only fills tables that are empty, so admin edits are never
  overwritten. The administrator account is the exception: it is upserted from
  `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_PHONE` on every boot, so changing the password
  in the dashboard environment and restarting is enough to rotate it.
- **`.env.base44-defaults`** holds development placeholders (admin login, `JWT_SECRET`). It is
  listed **first** in the compose `env_file` chain, so real values from
  `/run/base44/app.env` win. Development login: `admin@amiranstone.com` / `Amiran@1404`.
- **Uploaded photographs** go to the `uploads` named volume mounted at `/app/uploads` and are
  served by the API under `/uploads/...`. Seed images are static files in
  `web/public/images/` referenced by path, so they work without the API.
- **Money is stored in Toman as `bigint`**, one price per `price_unit` (متر مربع by default).
  The client never sends prices: `POST /api/orders` recomputes the total from the products
  table.
- **Order numbers** are `AS-YYYYMMDD-NNNN`; collisions are retried inside the transaction.
- **Access control lives in the API** (`server/src/auth.js` → `requireUser` / `requireAdmin`,
  applied as a `preHandler` hook to every `/api/admin/*` route). The admin UI guard is only a
  convenience.
- **`useReveal`** (`web/src/lib/useReveal.js`) reveals `[data-reveal]` nodes with an
  IntersectionObserver plus a MutationObserver. Without the mutation pass, content rendered
  after the first paint (API results) stayed at `opacity: 0`.
- **Vite host allowlist** is derived from `BASE44_SANDBOX_HOST_DOMAIN`; the preview origin must
  not be hardcoded anywhere.
- **Legacy code**: the root `package.json`, `src/`, `miniapp/` and `render.yaml` belong to an
  unrelated Telegram escrow prototype that predates this platform. They are not part of the
  compose stack and are intentionally left untouched.

## Verifying a change

There is no automated test suite. Check the API and the two websites:

```bash
curl -s http://localhost:3000/api/health
curl -s "http://localhost:3000/api/products?limit=2"
curl -s -c /tmp/c.txt -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"identifier":"admin@amiranstone.com","password":"Amiran@1404"}'
curl -s -b /tmp/c.txt http://localhost:3000/api/admin/stats
```

Flows worth re-checking after a change: add a product in `/admin/products/new` → it appears in
`/products`; place an order from a product page → it appears in `/admin/orders`; change the
order status there → the customer sees the new status under `/account`.

Resetting the database destroys the uploads and all content:
`docker compose -f docker-compose.base44.yml down -v` (only when that is what you want).
