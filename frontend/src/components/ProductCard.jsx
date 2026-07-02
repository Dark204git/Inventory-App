import React from 'react';
import { Pencil, Trash2, PackageX, ShoppingCart } from 'lucide-react';

const StockPill = ({ stockQuantity }) => {
  if (stockQuantity <= 0) {
    return (
      <span
        className="flex items-center gap-1 rounded-full bg-ledger-red/10 px-2.5 py-1 text-[11px]
          font-bold uppercase tracking-wide text-ledger-red animate-pulse-danger"
      >
        <PackageX size={12} /> Out of stock
      </span>
    );
  }
  if (stockQuantity <= 5) {
    return (
      <span className="rounded-full bg-ledger-amber/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ledger-amber">
        Low &middot; {stockQuantity} left
      </span>
    );
  }
  return (
    <span className="rounded-full bg-ledger-green/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ledger-green">
      {stockQuantity} in stock
    </span>
  );
};

const ProductCard = ({ product, onEdit, onDelete, onAddToCart }) => {
  const outOfStock = product.stockQuantity <= 0;

  return (
    <div className="card-surface group flex flex-col overflow-hidden transition hover:shadow-panel">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-paper-200">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-3xl font-bold text-ink-900/10">
            {product.name?.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="absolute right-2.5 top-2.5">
          <StockPill stockQuantity={product.stockQuantity} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div>
          <p className="line-clamp-1 font-display text-sm font-semibold text-ink-900">
            {product.name}
          </p>
          <p className="mt-0.5 font-mono text-xs text-ink-900/40">{product.code}</p>
        </div>
        <span className="w-fit rounded-md bg-paper-200 px-2 py-0.5 text-[11px] font-medium text-ink-900/60">
          {product.category}
        </span>

        <div className="mt-auto flex items-center justify-between pt-2">
          <p className="font-display text-lg font-bold text-ink-900">
            ₹{product.price.toLocaleString('en-IN')}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(product)}
              className="rounded-lg p-2 text-ink-900/40 transition hover:bg-paper-200 hover:text-ink-900"
              aria-label={`Edit ${product.name}`}
            >
              <Pencil size={15} />
            </button>
            <button
              onClick={() => onDelete(product)}
              className="rounded-lg p-2 text-ink-900/40 transition hover:bg-ledger-red/10 hover:text-ledger-red"
              aria-label={`Delete ${product.name}`}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        <button
          onClick={() => onAddToCart(product)}
          disabled={outOfStock}
          className="btn-accent mt-1 w-full py-2 text-xs disabled:bg-ink-900/10 disabled:text-ink-900/30 disabled:shadow-none"
        >
          <ShoppingCart size={14} /> Add to cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
