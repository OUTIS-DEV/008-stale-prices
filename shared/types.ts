/**
 * Shapes shared by the API and the shop.
 *
 * Prices are stored once, in pence (GBP), and converted per request into the
 * shopper's currency. Amounts are always in minor units (pence or cents).
 */
export const CURRENCIES = ['GBP', 'EUR', 'USD'] as const;
export type Currency = (typeof CURRENCIES)[number];

export type Money = {
  amount: number;
  currency: Currency;
  formatted: string;
};

export type ProductSummary = {
  id: string;
  name: string;
  origin: string;
  roast: 'Light' | 'Medium' | 'Dark';
  weightGrams: number;
  price: Money;
};

export type Product = ProductSummary & {
  description: string;
  notes: string[];
  priceUpdatedAt: string;
};

export type AdminProduct = {
  id: string;
  name: string;
  basePricePence: number;
  price: Money;
  priceUpdatedAt: string;
};
