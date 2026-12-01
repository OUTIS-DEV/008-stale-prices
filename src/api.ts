import type { AdminProduct, Currency, Product, ProductSummary } from '../shared/types';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = body.error ?? body.errors?.join(', ') ?? `HTTP ${response.status}`;
    throw new Error(message);
  }
  return body as T;
}

export async function fetchProducts(currency: Currency): Promise<ProductSummary[]> {
  const { products } = await request<{ products: ProductSummary[] }>(`/api/products?currency=${currency}`);
  return products;
}

export function fetchProduct(id: string, currency: Currency): Promise<Product> {
  return request<Product>(`/api/products/${encodeURIComponent(id)}?currency=${currency}`);
}

export function updatePrice(id: string, basePricePence: number, adminToken: string): Promise<AdminProduct> {
  return request<AdminProduct>(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ basePricePence }),
  });
}
