import React, { useState } from 'react';
import Modal from './Modal.jsx';

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const ClearDueModal = ({ receipt, onClose, onSubmit }) => {
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(Number(amount));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title="Clear Due Amount" onClose={onClose} maxWidth="max-w-sm">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="rounded-lg bg-ledger-red/10 px-3.5 py-2.5 text-sm font-semibold text-ledger-red">
          Outstanding due: {money(receipt.dueAmount)}
        </p>
        <div>
          <label className="label-text">Payment Amount (₹)</label>
          <input
            required
            type="number"
            min={0.01}
            max={receipt.dueAmount}
            step="0.01"
            className="input-field"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
          />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-accent flex-1">
            {submitting ? 'Saving…' : 'Record Payment'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ClearDueModal;
