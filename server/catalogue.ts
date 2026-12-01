import { SEED_PRODUCTS, type StoredProduct } from './seed.js';

export type { StoredProduct };

export function createCatalogue(seed: StoredProduct[] = SEED_PRODUCTS, now: () => Date = () => new Date()) {
  const products = new Map(seed.map((product) => [product.id, { ...product, notes: [...product.notes] }]));

  return {
    list(): StoredProduct[] {
      return [...products.values()].sort((a, b) => a.name.localeCompare(b.name));
    },
    get(id: string): StoredProduct | undefined {
      return products.get(id);
    },
    updatePrice(id: string, basePricePence: number): { before: number; product: StoredProduct } | undefined {
      const product = products.get(id);
      if (!product) return undefined;
      const before = product.basePricePence;
      product.basePricePence = basePricePence;
      product.priceUpdatedAt = now().toISOString();
      return { before, product };
    },
  };
}

export type Catalogue = ReturnType<typeof createCatalogue>;

export function validatePriceUpdate(input: unknown): { basePricePence?: number; errors: string[] } {
  const body = (input ?? {}) as Record<string, unknown>;
  const value = body.basePricePence;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 100 || value > 100_000) {
    return { errors: ['basePricePence must be a whole number of pence between 100 and 100000'] };
  }
  return { basePricePence: value, errors: [] };
}
