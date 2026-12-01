// @vitest-environment node
// What shoppers see on product pages. These fail on the starter until the bug is fixed.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getJson, patchPrice, startApi, type RunningApi } from './helpers';

let api: RunningApi;
beforeEach(async () => { api = await startApi(); });
afterEach(async () => { await api.close(); });

const priceOf = async (id: string, currency: string) => (await getJson(api, `/api/products/${id}?currency=${currency}`)).body.price;

describe('product page prices', () => {
  it('serves every shopper the price in their own currency', async () => {
    // A shopper in the UK opens the page first, then shoppers in Ireland and the US.
    expect(await priceOf('ethiopia-guji', 'GBP')).toEqual({ amount: 1200, currency: 'GBP', formatted: '£12.00' });
    expect(await priceOf('ethiopia-guji', 'EUR')).toEqual({ amount: 1404, currency: 'EUR', formatted: '€14.04' });
    expect(await priceOf('ethiopia-guji', 'USD')).toEqual({ amount: 1524, currency: 'USD', formatted: 'US$15.24' });
  });

  it('shows a new price immediately in every currency after an admin update', async () => {
    for (const currency of ['GBP', 'EUR', 'USD']) await priceOf('ethiopia-guji', currency);

    expect((await patchPrice(api, 'ethiopia-guji', 1400)).status).toBe(200);

    expect({
      GBP: (await priceOf('ethiopia-guji', 'GBP')).formatted,
      EUR: (await priceOf('ethiopia-guji', 'EUR')).formatted,
      USD: (await priceOf('ethiopia-guji', 'USD')).formatted,
    }).toEqual({ GBP: '£14.00', EUR: '€16.38', USD: 'US$17.78' });
  });

  it('keeps caching product pages after an update', async () => {
    await priceOf('kenya-nyeri', 'GBP');
    await patchPrice(api, 'kenya-nyeri', 1500);

    const afterUpdate = await getJson(api, '/api/products/kenya-nyeri?currency=GBP');
    expect(afterUpdate.body.price.formatted).toBe('£15.00');
    const again = await getJson(api, '/api/products/kenya-nyeri?currency=GBP');
    expect(again).toMatchObject({ cache: 'HIT', body: { price: { formatted: '£15.00' } } });
  });
});
