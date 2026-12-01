import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import type { Product } from '../shared/types';
import { createApp } from '../server/app';
import { createResponseCache } from '../server/cache';
import { createCatalogue } from '../server/catalogue';

export const ADMIN_TOKEN = 'test-admin-token';

export type RunningApi = {
  origin: string;
  /** Moves the API's clock forward (cache ages and priceUpdatedAt). */
  advance: (ms: number) => void;
  logs: string[];
  close: () => Promise<void>;
};

/** Starts the real API on a free port with a fresh catalogue, a fresh cache and a controllable clock. */
export async function startApi({ ttlSeconds = 600 } = {}): Promise<RunningApi> {
  let clock = Date.parse('2028-05-04T09:00:00.000Z');
  const logs: string[] = [];
  const app = createApp({
    catalogue: createCatalogue(undefined, () => new Date(clock)),
    cache: createResponseCache<Product>({ ttlMs: ttlSeconds * 1000, now: () => clock }),
    adminToken: ADMIN_TOKEN,
    log: (line) => logs.push(line),
  });
  const server: Server = await new Promise((resolve) => {
    const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
  });
  const { port } = server.address() as AddressInfo;
  return {
    origin: `http://127.0.0.1:${port}`,
    advance: (ms) => { clock += ms; },
    logs,
    close: () => new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve()))),
  };
}

export async function getJson(api: RunningApi, path: string) {
  const response = await fetch(`${api.origin}${path}`);
  return { status: response.status, cache: response.headers.get('x-cache'), body: await response.json() };
}

export async function patchPrice(api: RunningApi, id: string, basePricePence: unknown, token = ADMIN_TOKEN) {
  const response = await fetch(`${api.origin}/api/admin/products/${id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ basePricePence }),
  });
  return { status: response.status, body: await response.json() };
}

/** Lets the app's relative fetch('/api/...') calls reach the test API. */
export function routeFetchTo(origin: string): () => void {
  const realFetch = globalThis.fetch;
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
    realFetch(typeof input === 'string' && input.startsWith('/') ? `${origin}${input}` : input, init)) as typeof fetch;
  return () => {
    globalThis.fetch = realFetch;
  };
}
