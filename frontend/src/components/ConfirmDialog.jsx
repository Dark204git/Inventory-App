import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal.jsx';

const ConfirmDialog = ({ title, message, confirmLabel = 'Confirm', onConfirm, onClose, danger = true }) => (
  <Modal title={title} onClose={onClose} maxWidth="max-w-sm">
    <div className="flex flex-col items-start gap-3">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-full ${
          danger ? 'bg-ledger-red/10 text-ledger-red' : 'bg-brass-500/10 text-brass-600'
        }`}
      >
        <AlertTriangle size={18} />
      </div>
      <p className="text-sm text-ink-900/70">{message}</p>
      <div className="mt-2 flex w-full gap-2">
        <button onClick={onClose} className="btn-ghost flex-1">
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition active:scale-[0.98] ${
            danger ? 'bg-ledger-red hover:bg-red-700' : 'bg-ink-950 hover:bg-ink-900'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </Modal>
);

export default ConfirmDialog;
