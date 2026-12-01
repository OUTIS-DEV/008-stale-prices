import { useState, type FormEvent } from 'react';
import type { ProductSummary } from '../../shared/types';
import { formatPence, parsePounds } from '../lib/money';

type Props = {
  products: ProductSummary[];
  onUpdate: (id: string, basePricePence: number, adminToken: string) => Promise<void>;
};

export function PriceAdmin({ products, onUpdate }: Props) {
  const [productId, setProductId] = useState('');
  const [price, setPrice] = useState('');
  const [token, setToken] = useState('');
  const [status, setStatus] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const id = productId || products[0]?.id;
    const pence = parsePounds(price);
    if (!id || pence === null) {
      setStatus('Enter a price in pounds, for example 14.00');
      return;
    }
    try {
      await onUpdate(id, pence, token);
      setStatus(`Saved: ${id} now costs ${formatPence(pence)}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not save the price');
    }
  }

  return (
    <form className="price-admin" aria-label="Price admin" onSubmit={handleSubmit}>
      <h2>Price admin</h2>
      <label>
        Product
        <select value={productId || products[0]?.id || ''} onChange={(event) => setProductId(event.target.value)}>
          {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
        </select>
      </label>
      <label>
        New price (£)
        <input inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="14.00" />
      </label>
      <label>
        Admin token
        <input type="password" value={token} onChange={(event) => setToken(event.target.value)} autoComplete="off" />
      </label>
      <button type="submit">Update price</button>
      {status && <p role="status">{status}</p>}
    </form>
  );
}
