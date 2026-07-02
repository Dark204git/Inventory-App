import React, { useEffect, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import Modal from './Modal.jsx';

const EMPTY_FORM = { name: '', code: '', category: '', image: '', stockQuantity: 0, price: '' };

const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const ProductFormModal = ({ product, onClose, onSubmit }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        code: product.code,
        category: product.category,
        image: product.image || '',
        stockQuantity: product.stockQuantity,
        price: product.price,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [product]);

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await fileToBase64(file);
    setForm((f) => ({ ...f, image: base64 }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        stockQuantity: Number(form.stockQuantity),
        price: Number(form.price),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title={product ? 'Edit Product' : 'Add New Product'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="label-text">Product Image</label>
          <label className="flex h-32 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-ink-900/20 bg-paper-200 transition hover:border-brass-500">
            {form.image ? (
              <img src={form.image} alt="Preview" className="h-full w-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-1 text-ink-900/40">
                <ImagePlus size={22} />
                <span className="text-xs">Upload image</span>
              </div>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-text">Product Name</label>
            <input
              required
              className="input-field"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Cotton T-Shirt"
            />
          </div>
          <div>
            <label className="label-text">Product Code</label>
            <input
              required
              className="input-field font-mono"
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
              placeholder="e.g. TSH-001"
            />
          </div>
        </div>

        <div>
          <label className="label-text">Category</label>
          <input
            required
            className="input-field"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            placeholder="e.g. Apparel"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-text">Stock Quantity</label>
            <input
              required
              type="number"
              min={0}
              className="input-field"
              value={form.stockQuantity}
              onChange={(e) => setForm((f) => ({ ...f, stockQuantity: e.target.value }))}
            />
          </div>
          <div>
            <label className="label-text">Price (₹)</label>
            <input
              required
              type="number"
              min={0}
              step="0.01"
              className="input-field"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            />
          </div>
        </div>

        <div className="mt-2 flex gap-2">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-accent flex-1">
            {submitting ? 'Saving…' : product ? 'Save Changes' : 'Add Product'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProductFormModal;
