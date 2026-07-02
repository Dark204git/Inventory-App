import React, { useEffect, useState } from 'react';
import { ImagePlus, Save } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import * as shopApi from '../api/shopProfile.js';

const EMPTY = { shopName: '', mobileNumber: '', gstNumber: '', shopAddress: '', shopEmail: '', shopLogo: '' };

const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const ShopProfilePage = () => {
  const { shopProfile, refreshShopProfile, pushToast } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (shopProfile) setForm({ ...EMPTY, ...shopProfile });
  }, [shopProfile]);

  const handleLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await fileToBase64(file);
    setForm((f) => ({ ...f, shopLogo: base64 }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await shopApi.saveShopProfile(form);
      pushToast('Shop profile saved', 'success');
      refreshShopProfile();
    } catch (err) {
      pushToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-900">Shop Profile</h1>
        <p className="mt-1 text-sm text-ink-900/50">
          This information appears on every printed invoice.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card-surface mx-auto max-w-2xl p-6">
        <div className="mb-6 flex items-center gap-4">
          <label className="flex h-20 w-20 flex-shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-ink-900/20 bg-paper-200 transition hover:border-brass-500">
            {form.shopLogo ? (
              <img src={form.shopLogo} alt="Shop logo" className="h-full w-full object-cover" />
            ) : (
              <ImagePlus size={20} className="text-ink-900/30" />
            )}
            <input type="file" accept="image/*" className="hidden" onChange={handleLogo} />
          </label>
          <div>
            <p className="font-display text-sm font-semibold text-ink-900">Shop Logo</p>
            <p className="text-xs text-ink-900/40">PNG or JPG, square image recommended.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="label-text">Shop Name</label>
            <input
              required
              className="input-field"
              value={form.shopName}
              onChange={(e) => setForm((f) => ({ ...f, shopName: e.target.value }))}
            />
          </div>
          <div>
            <label className="label-text">Mobile Number</label>
            <input
              required
              className="input-field"
              value={form.mobileNumber}
              onChange={(e) => setForm((f) => ({ ...f, mobileNumber: e.target.value }))}
            />
          </div>
          <div>
            <label className="label-text">GST Number</label>
            <input
              className="input-field font-mono"
              value={form.gstNumber}
              onChange={(e) => setForm((f) => ({ ...f, gstNumber: e.target.value }))}
            />
          </div>
          <div className="col-span-2">
            <label className="label-text">Shop Email</label>
            <input
              type="email"
              className="input-field"
              value={form.shopEmail}
              onChange={(e) => setForm((f) => ({ ...f, shopEmail: e.target.value }))}
            />
          </div>
          <div className="col-span-2">
            <label className="label-text">Shop Address</label>
            <textarea
              rows={3}
              className="input-field resize-none"
              value={form.shopAddress}
              onChange={(e) => setForm((f) => ({ ...f, shopAddress: e.target.value }))}
            />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-accent mt-6 w-full py-3">
          <Save size={16} /> {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
};

export default ShopProfilePage;
