import express from 'express';
import type { Product } from '../shared/types.js';
import { createResponseCache, type ResponseCache } from './cache.js';
import { createCatalogue, type Catalogue } from './catalogue.js';
import { config } from './config.js';
import { consoleLogger, type Logger } from './logger.js';
import { adminRoutes } from './routes/admin.js';
import { productRoutes } from './routes/products.js';

export type AppOptions = {
  catalogue?: Catalogue;
  cache?: ResponseCache<Product>;
  adminToken?: string;
  log?: Logger;
};

export function createApp({
  catalogue = createCatalogue(),
  cache = createResponseCache<Product>({ ttlMs: config.cacheTtlSeconds * 1000 }),
  adminToken = config.adminToken,
  log = consoleLogger,
}: AppOptions = {}) {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  // Prices change: browsers and proxies must always come back to the API.
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  app.use('/api/products', productRoutes({ catalogue, cache, log }));
  app.use('/api/admin', adminRoutes({ catalogue, adminToken, log }));

  // Local diagnostics: what the product cache holds right now.
  app.get('/api/_debug/cache', (_req, res) => {
    res.json({ ttlSeconds: cache.ttlMs / 1000, entries: cache.snapshot() });
  });

  return app;
}
