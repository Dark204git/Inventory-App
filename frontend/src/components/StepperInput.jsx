import React from 'react';
import { Minus, Plus } from 'lucide-react';

const StepperInput = ({ value, onChange, min = 1, max = Infinity }) => {
  const clamp = (n) => Math.max(min, Math.min(max, n));

  return (
    <div className="inline-flex items-center overflow-hidden rounded-lg border border-ink-900/10 bg-white">
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        className="flex h-8 w-8 items-center justify-center text-ink-900/60 transition hover:bg-paper-200 disabled:opacity-30"
        aria-label="Decrease quantity"
      >
        <Minus size={14} />
      </button>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(clamp(Number(e.target.value) || min))}
        className="h-8 w-12 border-x border-ink-900/10 text-center text-sm font-semibold text-ink-900 focus:outline-none"
      />
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        className="flex h-8 w-8 items-center justify-center text-ink-900/60 transition hover:bg-paper-200 disabled:opacity-30"
        aria-label="Increase quantity"
      >
        <Plus size={14} />
      </button>
    </div>
  );
};

export default StepperInput;
