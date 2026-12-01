import { Router } from 'express';
import type { Product } from '../../shared/types.js';
import type { ResponseCache } from '../cache.js';
import type { Catalogue } from '../catalogue.js';
import type { Logger } from '../logger.js';
import { parseCurrency } from '../pricing.js';
import { toProduct, toSummary } from '../views.js';

export function productCacheKey(id: string): string {
  return `product:${id}`;
}

export function productRoutes({ catalogue, cache, log }: { catalogue: Catalogue; cache: ResponseCache<Product>; log: Logger }) {
  const router = Router();

  // The catalogue grid is cheap to build, so it is never cached.
  router.get('/', (req, res) => {
    const currency = parseCurrency(req.query.currency);
    if (!currency) {
      res.status(400).json({ error: 'currency must be one of GBP, EUR, USD' });
      return;
    }
    res.json({ currency, products: catalogue.list().map((product) => toSummary(product, currency)) });
  });

  router.get('/:id', (req, res) => {
    const currency = parseCurrency(req.query.currency);
    if (!currency) {
      res.status(400).json({ error: 'currency must be one of GBP, EUR, USD' });
      return;
    }

    const key = productCacheKey(req.params.id);
    const hit = cache.get(key);
    if (hit) {
      log(`[cache] HIT  ${key} age=${Math.round(hit.ageMs / 1000)}s (GET ${req.originalUrl})`);
      res.set('X-Cache', 'HIT').json(hit.value);
      return;
    }

    const product = catalogue.get(req.params.id);
    if (!product) {
      res.status(404).json({ error: `No product called ${req.params.id}` });
      return;
    }

    const body = toProduct(product, currency);
    cache.set(key, body);
    log(`[cache] MISS ${key} stored for ${cache.ttlMs / 1000}s (GET ${req.originalUrl})`);
    res.set('X-Cache', 'MISS').json(body);
  });

  return router;
}
