import { useCallback, useEffect, useState } from 'react';
import type { Currency, Product, ProductSummary } from '../shared/types';
import { fetchProduct, fetchProducts, updatePrice } from './api';
import { CurrencyPicker } from './components/CurrencyPicker';
import { PriceAdmin } from './components/PriceAdmin';
import { ProductGrid } from './components/ProductGrid';
import { ProductPage } from './components/ProductPage';

export function App() {
  const [currency, setCurrency] = useState<Currency>('GBP');
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');

  const loadProducts = useCallback(async (shownIn: Currency) => {
    try {
      setProducts(await fetchProducts(shownIn));
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load the catalogue');
    }
  }, []);

  const loadProduct = useCallback(async (id: string, shownIn: Currency) => {
    try {
      setProduct(await fetchProduct(id, shownIn));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load the product');
    }
  }, []);

  useEffect(() => {
    void loadProducts(currency);
  }, [currency, loadProducts]);

  useEffect(() => {
    if (selectedId) void loadProduct(selectedId, currency);
  }, [selectedId, currency, loadProduct]);

  async function handlePriceUpdate(id: string, basePricePence: number, adminToken: string) {
    await updatePrice(id, basePricePence, adminToken);
    // Re-read everything the shopper can see, straight from the API.
    await loadProducts(currency);
    if (selectedId) await loadProduct(selectedId, currency);
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>Larkspur Roasters · Shop</h1>
        <CurrencyPicker value={currency} onChange={setCurrency} />
      </header>
      {error && <p role="alert">{error}</p>}
      <div className="layout">
        <ProductGrid products={products} selectedId={selectedId} onSelect={setSelectedId} />
        <div className="sidebar">
          {product ? <ProductPage product={product} /> : <p className="hint">Choose a coffee to see its details.</p>}
          <PriceAdmin products={products} onUpdate={handlePriceUpdate} />
        </div>
      </div>
    </main>
  );
}
