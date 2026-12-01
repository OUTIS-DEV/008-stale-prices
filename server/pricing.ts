import { CURRENCIES, type Currency, type Money } from '../shared/types.js';

/**
 * Fixed exchange rates in basis points of one pound, so conversions are
 * integer maths and every test run sees the same amounts.
 */
export const RATES_BP: Record<Currency, number> = { GBP: 10_000, EUR: 11_700, USD: 12_700 };

/** Accepts 'EUR' or 'eur'; anything else is not a currency we sell in. */
export function parseCurrency(value: unknown, fallback: Currency = 'GBP'): Currency | null {
  if (value === undefined || value === '') return fallback;
  if (typeof value !== 'string') return null;
  const upper = value.toUpperCase();
  return (CURRENCIES as readonly string[]).includes(upper) ? (upper as Currency) : null;
}

export function priceIn(basePricePence: number, currency: Currency): Money {
  const amount = Math.round((basePricePence * RATES_BP[currency]) / 10_000);
  const formatted = new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(amount / 100);
  return { amount, currency, formatted };
}
