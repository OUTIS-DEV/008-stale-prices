import type { ProductSummary } from '../../shared/types';

type Props = { products: ProductSummary[]; selectedId: string | null; onSelect: (id: string) => void };

export function ProductGrid({ products, selectedId, onSelect }: Props) {
  return (
    <section className="product-grid" aria-label="Catalogue">
      {products.map((product) => (
        <button
          key={product.id}
          type="button"
          className={`product-card${product.id === selectedId ? ' is-selected' : ''}`}
          data-product-id={product.id}
          aria-pressed={product.id === selectedId}
          onClick={() => onSelect(product.id)}
        >
          <span className="product-name">{product.name}</span>
          <span className="product-meta">{product.origin} · {product.roast} roast · {product.weightGrams} g</span>
          <span className="product-price" data-testid={`card-price-${product.id}`}>{product.price.formatted}</span>
        </button>
      ))}
    </section>
  );
}
