import type { AdminProduct, Currency, Product, ProductSummary } from '../shared/types.js';
import type { StoredProduct } from './catalogue.js';
import { priceIn } from './pricing.js';

export function toSummary(product: StoredProduct, currency: Currency): ProductSummary {
  const { id, name, origin, roast, weightGrams } = product;
  return { id, name, origin, roast, weightGrams, price: priceIn(product.basePricePence, currency) };
}

export function toProduct(product: StoredProduct, currency: Currency): Product {
  return {
    ...toSummary(product, currency),
    description: product.description,
    notes: [...product.notes],
    priceUpdatedAt: product.priceUpdatedAt,
  };
}

export function toAdminProduct(product: StoredProduct): AdminProduct {
  const { id, name, basePricePence, priceUpdatedAt } = product;
  return { id, name, basePricePence, price: priceIn(basePricePence, 'GBP'), priceUpdatedAt };
}
