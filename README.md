# CompileFox — Stale Prices

Larkspur Roasters sells coffee beans in pounds, euros and dollars from one small Express API and a React shop. On Monday morning the shop manager raised the price of Ethiopia Guji from £12.00 to £14.00 in the price admin. The catalogue changed at once, but the product page kept saying £12.00 for another ten minutes, and a customer in Dublin was shown the price in pounds instead of euros. Find out why the product page disagrees with the catalogue, and fix it without giving up the product-page cache.

This project is intentionally broken. Everything you need is on your machine: no database, no external services.

## Requirements

- Node.js 20+ (22 recommended)
- npm

## Start locally

From this project root:

```bash
npm ci
cp .env.example .env
npm run api        # terminal 1: shop API on 127.0.0.1:3008
npm run dev        # terminal 2: shop on http://localhost:5173
```

The catalogue is deterministic. Prices are stored once, in pence, and converted with fixed rates (€1.17 and US$1.27 to the pound). The price admin form in the sidebar needs the `ADMIN_TOKEN` from your `.env` (`local-admin-token` unless you change it).

Watch the API terminal while you use the shop: every product-page request logs a cache `HIT` or `MISS`.

## Incident

Support ticket from the shop manager:

> At 09:02 I changed Ethiopia Guji to £14.00 and the admin said "Saved". The catalogue shows £14.00, but the product page still says £12.00 (refreshing does nothing). Fiona in Dublin says the same page showed her **£12.00** even though she had picked EUR. About ten minutes later it looked right again, without anyone touching it.

Reproduce it with `curl` (`-i` shows the headers):

```bash
curl -i "http://127.0.0.1:3008/api/products/ethiopia-guji?currency=GBP"
curl -i "http://127.0.0.1:3008/api/products/ethiopia-guji?currency=EUR"
curl -i -X PATCH "http://127.0.0.1:3008/api/admin/products/ethiopia-guji" \
  -H "authorization: Bearer local-admin-token" -H "content-type: application/json" \
  -d '{"basePricePence":1400}'
curl -i "http://127.0.0.1:3008/api/products/ethiopia-guji?currency=GBP"
curl "http://127.0.0.1:3008/api/products?currency=GBP"
```

## API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/products?currency=GBP` | catalogue grid; `currency` is GBP (default), EUR or USD |
| GET | `/api/products/:id?currency=GBP` | product page; sends `X-Cache: HIT` or `MISS` |
| PATCH | `/api/admin/products/:id` | `{ "basePricePence": 1400 }` with `Authorization: Bearer <ADMIN_TOKEN>` |
| GET | `/api/_debug/cache` | local diagnostics: what the product cache holds and how old each entry is |

Keep the API contract as it is. Product pages are the busiest requests in the shop, so they must stay cached: a repeat request for the same page should still be an `X-Cache: HIT`.

## Tests

```bash
npm test
```

The catalogue contract tests pass on the starter. The product-price and shop tests are expected to fail until the bug is fixed: they look at a product page in several currencies and after an admin price change. The tests run the real API with a fake clock, so cache ages are deterministic.

`npm run typecheck` checks the TypeScript.

## Project map

- `server/app.ts` — wires the routes, the response cache and `Cache-Control`
- `server/routes/products.ts` — catalogue and product-page endpoints
- `server/routes/admin.ts` — the price admin endpoint
- `server/cache.ts` — the in-memory response cache with a time-to-live
- `server/catalogue.ts`, `server/pricing.ts`, `server/views.ts` — products, currency conversion and response shapes
- `src/` — the React shop: catalogue, product page, currency picker and price admin
- `tests/` — API and shop contracts

## Hints

1. The catalogue is right and the product page is wrong, and both read the same product. What does the product page have that the catalogue does not? Look at the `X-Cache` header and the API log after the update.
2. Call `/api/_debug/cache` after viewing a product in two currencies. How many entries are there, and what are their keys? What does a cached body depend on?
3. A cache key must contain everything the response depends on, and whatever changes the data must also evict what was cached from it.
