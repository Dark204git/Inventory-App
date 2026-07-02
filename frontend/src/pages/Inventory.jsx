import React, { useMemo, useState } from 'react';
import { Plus, Search, PackageSearch } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import * as productsApi from '../api/products.js';
import ProductCard from '../components/ProductCard.jsx';
import ProductFormModal from '../components/ProductFormModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

const Inventory = () => {
  const { products, productsLoading, refreshProducts, addToCart, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const categories = useMemo(
    () => ['All', ...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      const matchesCategory = category === 'All' || p.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  const openCreate = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleSubmit = async (payload) => {
    try {
      if (editingProduct) {
        await productsApi.updateProduct(editingProduct._id, payload);
        pushToast('Product updated', 'success');
      } else {
        await productsApi.createProduct(payload);
        pushToast('Product added', 'success');
      }
      setShowForm(false);
      refreshProducts();
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await productsApi.deleteProduct(deleteTarget._id);
      pushToast('Product deleted', 'success');
      setDeleteTarget(null);
      refreshProducts();
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900">Inventory</h1>
          <p className="mt-1 text-sm text-ink-900/50">
            {products.length} products &middot; {products.filter((p) => p.stockQuantity <= 0).length} out of
            stock
          </p>
        </div>
        <button onClick={openCreate} className="btn-accent">
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-900/30" />
          <input
            className="input-field pl-9"
            placeholder="Search by name, code, or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === c
                  ? 'bg-ink-950 text-white'
                  : 'bg-white text-ink-900/60 hover:bg-paper-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {productsLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-white/60" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-900/15 py-24 text-center">
          <PackageSearch size={32} className="mb-3 text-ink-900/20" />
          <p className="font-display text-sm font-semibold text-ink-900/60">No products found</p>
          <p className="mt-1 text-xs text-ink-900/40">Try a different search term or add a new product.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      )}

      {showForm && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => setShowForm(false)}
          onSubmit={handleSubmit}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete product"
          message={`Are you sure you want to delete "${deleteTarget.name}"? This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default Inventory;
