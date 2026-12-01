import { Router, type NextFunction, type Request, type Response } from 'express';
import type { Catalogue } from '../catalogue.js';
import { validatePriceUpdate } from '../catalogue.js';
import type { Logger } from '../logger.js';
import { toAdminProduct } from '../views.js';

export function adminRoutes({ catalogue, adminToken, log }: { catalogue: Catalogue; adminToken: string; log: Logger }) {
  const router = Router();

  router.use((req: Request, res: Response, next: NextFunction) => {
    if (req.get('authorization') !== `Bearer ${adminToken}`) {
      res.status(401).json({ error: 'Admin token required' });
      return;
    }
    next();
  });

  router.patch('/products/:id', (req, res) => {
    const { basePricePence, errors } = validatePriceUpdate(req.body);
    if (basePricePence === undefined) {
      res.status(400).json({ errors });
      return;
    }
    const updated = catalogue.updatePrice(req.params.id, basePricePence);
    if (!updated) {
      res.status(404).json({ error: `No product called ${req.params.id}` });
      return;
    }
    log(`[admin] PATCH ${req.params.id} basePricePence ${updated.before} → ${basePricePence}`);
    res.json(toAdminProduct(updated.product));
  });

  return router;
}
