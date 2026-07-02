import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const ICONS = {
  success: <CheckCircle2 size={18} className="text-ledger-green" />,
  error: <AlertCircle size={18} className="text-ledger-red" />,
  info: <Info size={18} className="text-brass-500" />,
};

const ToastStack = () => {
  const { toasts } = useApp();

  return (
    <div data-no-print className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-center gap-2.5 rounded-xl border border-ink-900/5 bg-white
            px-4 py-3 text-sm font-medium text-ink-900 shadow-panel animate-[fadeIn_.2s_ease-out]"
        >
          {ICONS[t.type] || ICONS.info}
          {t.message}
        </div>
      ))}
    </div>
  );
};

export default ToastStack;
