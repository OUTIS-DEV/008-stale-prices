import type { Product } from '../../shared/types';

export function ProductPage({ product }: { product: Product }) {
  return (
    <article className="product-page" aria-label="Product details">
      <h2>{product.name}</h2>
      <p className="product-meta">{product.origin} · {product.roast} roast · {product.weightGrams} g</p>
      <p className="product-page-price" data-testid="product-price">{product.price.formatted}</p>
      <p>{product.description}</p>
      <p className="product-notes">Tasting notes: {product.notes.join(', ')}</p>
      <button type="button" className="add-to-basket">Add to basket</button>
    </article>
  );
}
