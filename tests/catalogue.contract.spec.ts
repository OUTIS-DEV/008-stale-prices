// @vitest-environment node
// The shop API's contract. These tests pass on the starter and must keep passing.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getJson, patchPrice, startApi, type RunningApi } from './helpers';

let api: RunningApi;
beforeEach(async () => { api = await startApi(); });
afterEach(async () => { await api.close(); });

describe('catalogue API contract', () => {
  it('lists the catalogue in pounds by default, sorted by name', async () => {
    const { status, body } = await getJson(api, '/api/products');
    expect(status).toBe(200);
    expect(body.currency).toBe('GBP');
    expect(body.products.map((product: { id: string }) => product.id)).toEqual([
      'colombia-huila', 'ethiopia-guji', 'house-espresso', 'kenya-nyeri', 'sumatra-mandheling', 'swiss-water-decaf',
    ]);
    expect(body.products[1].price).toEqual({ amount: 1200, currency: 'GBP', formatted: '£12.00' });
  });

  it('converts catalogue prices into euros and dollars', async () => {
    const euros = await getJson(api, '/api/products?currency=EUR');
    const dollars = await getJson(api, '/api/products?currency=usd');
    const guji = (body: { products: { id: string; price: unknown }[] }) => body.products.find((product) => product.id === 'ethiopia-guji')?.price;
    expect(guji(euros.body)).toEqual({ amount: 1404, currency: 'EUR', formatted: '€14.04' });
    expect(guji(dollars.body)).toEqual({ amount: 1524, currency: 'USD', formatted: 'US$15.24' });
  });

  it('returns a product page and caches it for repeat visitors', async () => {
    const first = await getJson(api, '/api/products/ethiopia-guji');
    expect(first).toMatchObject({ status: 200, cache: 'MISS' });
    expect(first.body).toMatchObject({ id: 'ethiopia-guji', notes: ['bergamot', 'peach', 'jasmine'], price: { formatted: '£12.00' } });

    const second = await getJson(api, '/api/products/ethiopia-guji?currency=GBP');
    expect(second).toMatchObject({ status: 200, cache: 'HIT' });
    expect(second.body).toEqual(first.body);
  });

  it('expires cached product pages after the time-to-live', async () => {
    await getJson(api, '/api/products/kenya-nyeri');
    api.advance(599_000);
    expect((await getJson(api, '/api/products/kenya-nyeri')).cache).toBe('HIT');
    api.advance(2_000);
    expect((await getJson(api, '/api/products/kenya-nyeri')).cache).toBe('MISS');
  });

  it('rejects unknown currencies and products', async () => {
    expect((await getJson(api, '/api/products?currency=JPY')).status).toBe(400);
    expect((await getJson(api, '/api/products/ethiopia-guji?currency=JPY')).status).toBe(400);
    expect((await getJson(api, '/api/products/not-a-coffee')).status).toBe(404);
  });

  it('only lets admins change prices, and validates them', async () => {
    expect((await patchPrice(api, 'ethiopia-guji', 1400, 'wrong-token')).status).toBe(401);
    expect((await patchPrice(api, 'ethiopia-guji', 14.5)).status).toBe(400);
    expect((await patchPrice(api, 'ethiopia-guji', '1400')).status).toBe(400);
    expect((await patchPrice(api, 'not-a-coffee', 1400)).status).toBe(404);

    api.advance(60_000);
    const updated = await patchPrice(api, 'ethiopia-guji', 1400);
    expect(updated.status).toBe(200);
    expect(updated.body).toEqual({
      id: 'ethiopia-guji', name: 'Ethiopia Guji', basePricePence: 1400,
      price: { amount: 1400, currency: 'GBP', formatted: '£14.00' }, priceUpdatedAt: '2028-05-04T09:01:00.000Z',
    });
  });

  it('shows a new price in the catalogue list straight away', async () => {
    await patchPrice(api, 'ethiopia-guji', 1400);
    const { body } = await getJson(api, '/api/products?currency=EUR');
    expect(body.products.find((product: { id: string }) => product.id === 'ethiopia-guji').price.formatted).toBe('€16.38');
  });

  it('tells browsers not to cache API responses', async () => {
    const response = await fetch(`${api.origin}/api/products/ethiopia-guji`);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });
});
