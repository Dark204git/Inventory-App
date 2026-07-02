import React from 'react';
import { CheckCircle2, Clock, RotateCcw } from 'lucide-react';

const STATUS_STYLES = {
  Paid: 'bg-ledger-green/10 text-ledger-green',
  'Partially Paid': 'bg-ledger-amber/10 text-ledger-amber',
};

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const InvoiceReceipt = ({ receipt, shopProfile, onOpenReturn, onOpenClearDue }) => {
  if (!receipt) return null;

  const StatusIcon = receipt.paymentStatus === 'Paid' ? CheckCircle2 : Clock;

  return (
    <div
      data-print-area
      className="relative mx-auto w-full max-w-xl bg-white p-8 shadow-panel"
      style={{
        clipPath:
          'polygon(0% 0%, 100% 0%, 100% 98%, 98% 100%, 94% 98%, 90% 100%, 86% 98%, 82% 100%, 78% 98%, 74% 100%, 70% 98%, 66% 100%, 62% 98%, 58% 100%, 54% 98%, 50% 100%, 46% 98%, 42% 100%, 38% 98%, 34% 100%, 30% 98%, 26% 100%, 22% 98%, 18% 100%, 14% 98%, 10% 100%, 6% 98%, 2% 100%, 0% 98%)',
      }}
    >
      {/* Header: shop identity */}
      <div className="flex items-start justify-between border-b border-dashed border-ink-900/15 pb-4">
        <div className="flex items-center gap-3">
          {shopProfile?.shopLogo ? (
            <img src={shopProfile.shopLogo} alt="Shop logo" className="h-12 w-12 rounded-lg object-cover" />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-ink-950 font-display text-lg font-bold text-white">
              {(shopProfile?.shopName || 'S').slice(0, 1)}
            </div>
          )}
          <div>
            <p className="font-display text-base font-bold text-ink-900">
              {shopProfile?.shopName || 'Your Shop Name'}
            </p>
            <p className="text-xs text-ink-900/50">{shopProfile?.shopAddress}</p>
            <p className="text-xs text-ink-900/50">
              {shopProfile?.mobileNumber}
              {shopProfile?.shopEmail ? ` · ${shopProfile.shopEmail}` : ''}
            </p>
            {shopProfile?.gstNumber && (
              <p className="text-xs text-ink-900/50">GSTIN: {shopProfile.gstNumber}</p>
            )}
          </div>
        </div>
        <span
          className={`flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${STATUS_STYLES[receipt.paymentStatus]}`}
        >
          <StatusIcon size={12} /> {receipt.paymentStatus}
        </span>
      </div>

      {/* Invoice meta */}
      <div className="mt-4 grid grid-cols-2 gap-3 border-b border-dashed border-ink-900/15 pb-4 font-mono text-xs text-ink-900/70">
        <div>
          <p className="text-ink-900/40">Invoice No.</p>
          <p className="font-semibold text-ink-900">{receipt.invoiceNumber}</p>
        </div>
        <div className="text-right">
          <p className="text-ink-900/40">Date</p>
          <p className="font-semibold text-ink-900">
            {new Date(receipt.createdAt).toLocaleString('en-IN')}
          </p>
        </div>
        <div>
          <p className="text-ink-900/40">Customer</p>
          <p className="font-semibold text-ink-900">{receipt.customerName}</p>
        </div>
        <div className="text-right">
          <p className="text-ink-900/40">Mobile</p>
          <p className="font-semibold text-ink-900">{receipt.customerMobile}</p>
        </div>
        {receipt.customerAddress && (
          <div className="col-span-2">
            <p className="text-ink-900/40">Address</p>
            <p className="font-semibold text-ink-900">{receipt.customerAddress}</p>
          </div>
        )}
      </div>

      {/* Line items */}
      <div className="mt-4">
        <div className="grid grid-cols-12 gap-2 pb-2 text-[11px] font-bold uppercase tracking-wide text-ink-900/40">
          <span className="col-span-5">Item</span>
          <span className="col-span-2 text-center">Qty</span>
          <span className="col-span-2 text-right">Price</span>
          <span className="col-span-3 text-right">Total</span>
        </div>
        <div className="flex flex-col divide-y divide-dashed divide-ink-900/10">
          {receipt.items.map((item) => {
            const netQty = item.quantity - (item.returnedQuantity || 0);
            return (
              <div key={item.code} className="grid grid-cols-12 gap-2 py-2 text-sm">
                <div className="col-span-5">
                  <p className="font-medium text-ink-900">{item.name}</p>
                  <p className="font-mono text-[11px] text-ink-900/40">{item.code}</p>
                  {item.returnedQuantity > 0 && (
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-ledger-red">
                      <RotateCcw size={10} /> {item.returnedQuantity} returned
                    </p>
                  )}
                </div>
                <span className="col-span-2 self-center text-center font-mono">{netQty}</span>
                <span className="col-span-2 self-center text-right font-mono">{money(item.price)}</span>
                <span className="col-span-3 self-center text-right font-mono font-semibold">
                  {money(netQty * item.price)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Totals */}
      <div className="mt-4 space-y-1.5 border-t border-dashed border-ink-900/15 pt-4 font-mono text-sm">
        <div className="flex justify-between text-ink-900/60">
          <span>Subtotal</span>
          <span>{money(receipt.subTotal)}</span>
        </div>
        <div className="flex justify-between text-ink-900/60">
          <span>Discount</span>
          <span>-{money(receipt.discount)}</span>
        </div>
        <div className="flex justify-between text-base font-bold text-ink-900">
          <span>Grand Total</span>
          <span>{money(receipt.grandTotal)}</span>
        </div>
        <div className="flex justify-between text-ledger-green">
          <span>Amount Paid</span>
          <span>{money(receipt.amountPaid)}</span>
        </div>
        <div
          className={`flex justify-between font-bold ${
            receipt.dueAmount > 0 ? 'text-ledger-red' : 'text-ink-900/40'
          }`}
        >
          <span>Balance Due</span>
          <span>{money(receipt.dueAmount)}</span>
        </div>
      </div>

      {/* Payment method */}
      <div className="mt-4 flex items-center justify-between border-t border-dashed border-ink-900/15 pt-4 text-xs text-ink-900/50">
        <span>
          Paid via <strong className="text-ink-900/80">{receipt.paymentMethod}</strong>
          {receipt.transactionNumber && ` · Txn ${receipt.transactionNumber}`}
        </span>
      </div>

      {/* Signature */}
      {receipt.ownerSignature && (
        <div className="mt-4 flex items-center justify-end border-t border-dashed border-ink-900/15 pt-4">
          <div className="text-center">
            <img src={receipt.ownerSignature} alt="Owner signature" className="h-12 object-contain" />
            <p className="mt-1 text-[11px] text-ink-900/40">Authorized Signature</p>
          </div>
        </div>
      )}

      {/* Actions (hidden on print) */}
      {(onOpenReturn || onOpenClearDue) && (
        <div data-no-print className="mt-6 flex gap-2 border-t border-ink-900/10 pt-5">
          {onOpenClearDue && receipt.paymentStatus !== 'Paid' && (
            <button onClick={onOpenClearDue} className="btn-accent flex-1 text-xs">
              Clear Due
            </button>
          )}
          {onOpenReturn && (
            <button onClick={onOpenReturn} className="btn-ghost flex-1 text-xs">
              <RotateCcw size={14} /> Process Return
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default InvoiceReceipt;
