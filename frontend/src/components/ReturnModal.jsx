import React, { useState } from 'react';
import Modal from './Modal.jsx';
import StepperInput from './StepperInput.jsx';

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const ReturnModal = ({ receipt, onClose, onSubmit }) => {
  const returnable = receipt.items.filter((i) => i.quantity - i.returnedQuantity > 0);
  const [quantities, setQuantities] = useState(
    Object.fromEntries(returnable.map((i) => [i.productId, 0]))
  );
  const [submitting, setSubmitting] = useState(false);

  const refundTotal = returnable.reduce(
    (sum, i) => sum + (quantities[i.productId] || 0) * i.price,
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const returns = returnable
      .filter((i) => quantities[i.productId] > 0)
      .map((i) => ({ productId: i.productId, quantity: quantities[i.productId] }));

    if (returns.length === 0) return;

    setSubmitting(true);
    try {
      await onSubmit(returns);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title="Process Return" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col divide-y divide-ink-900/5">
          {returnable.map((item) => {
            const maxReturnable = item.quantity - item.returnedQuantity;
            return (
              <div key={item.productId} className="flex items-center gap-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-900">{item.name}</p>
                  <p className="text-xs text-ink-900/40">Eligible: {maxReturnable} units</p>
                </div>
                <StepperInput
                  value={quantities[item.productId]}
                  min={0}
                  max={maxReturnable}
                  onChange={(q) => setQuantities((qs) => ({ ...qs, [item.productId]: q }))}
                />
              </div>
            );
          })}
        </div>

        <div className="rounded-lg bg-brass-500/10 px-3.5 py-2.5 text-sm font-semibold text-brass-700">
          Refund value: {money(refundTotal)}
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button type="submit" disabled={submitting || refundTotal === 0} className="btn-accent flex-1">
            {submitting ? 'Processing…' : 'Confirm Return'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ReturnModal;
