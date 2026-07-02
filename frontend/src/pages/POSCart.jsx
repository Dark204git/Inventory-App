import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import * as receiptsApi from '../api/receipts.js';
import StepperInput from '../components/StepperInput.jsx';
import SignaturePad from '../components/SignaturePad.jsx';

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const genInvoiceNumber = () => `INV-${Date.now().toString().slice(-8)}`;

const POSCart = () => {
  const { cart, updateCartQuantity, removeFromCart, clearCart, cartTotals, refreshProducts, pushToast } =
    useApp();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState({ customerName: '', customerMobile: '', customerAddress: '' });
  const [discount, setDiscount] = useState(0);
  const [amountPaid, setAmountPaid] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [transactionNumber, setTransactionNumber] = useState('');
  const [signature, setSignature] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const grandTotal = useMemo(
    () => Math.max(cartTotals.subTotal - Number(discount || 0), 0),
    [cartTotals.subTotal, discount]
  );
  const dueAmount = useMemo(
    () => Math.max(grandTotal - Number(amountPaid || 0), 0),
    [grandTotal, amountPaid]
  );

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      pushToast('Cart is empty', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        invoiceNumber: genInvoiceNumber(),
        ...customer,
        items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        discount: Number(discount) || 0,
        amountPaid: Number(amountPaid) || 0,
        paymentMethod,
        transactionNumber,
        ownerSignature: signature,
      };
      const receipt = await receiptsApi.createReceipt(payload);
      pushToast(`Invoice ${receipt.invoiceNumber} created`, 'success');
      clearCart();
      refreshProducts(); // reflect decremented stock instantly
      navigate('/invoices', { state: { openReceiptId: receipt._id } });
    } catch (err) {
      pushToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-900">POS Cart</h1>
        <p className="mt-1 text-sm text-ink-900/50">Build the order, then check out to generate an invoice.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_1fr]">
        {/* Cart list */}
        <div className="card-surface p-5">
          <h2 className="mb-4 font-display text-sm font-bold uppercase tracking-wide text-ink-900/50">
            Cart Items ({cart.length})
          </h2>

          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <ShoppingBag size={28} className="mb-3 text-ink-900/20" />
              <p className="text-sm font-medium text-ink-900/50">Your cart is empty</p>
              <p className="mt-1 text-xs text-ink-900/35">Add products from the Inventory page.</p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-ink-900/5">
              {cart.map((item) => (
                <div key={item.productId} className="flex items-center gap-4 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-900">{item.name}</p>
                    <p className="font-mono text-xs text-ink-900/40">{item.code}</p>
                  </div>
                  <StepperInput
                    value={item.quantity}
                    max={item.stockQuantity}
                    onChange={(q) => updateCartQuantity(item.productId, q)}
                  />
                  <p className="w-20 text-right text-sm font-semibold text-ink-900">
                    {money(item.price * item.quantity)}
                  </p>
                  <button
                    onClick={() => removeFromCart(item.productId)}
                    className="rounded-lg p-2 text-ink-900/30 transition hover:bg-ledger-red/10 hover:text-ledger-red"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 space-y-1.5 border-t border-ink-900/10 pt-4 font-mono text-sm">
            <div className="flex justify-between text-ink-900/60">
              <span>Subtotal</span>
              <span>{money(cartTotals.subTotal)}</span>
            </div>
            <div className="flex justify-between text-ink-900/60">
              <span>Discount</span>
              <span>-{money(discount)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-ink-900">
              <span>Grand Total</span>
              <span>{money(grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Checkout form */}
        <form onSubmit={handleCheckout} className="card-surface flex flex-col gap-4 p-5">
          <h2 className="font-display text-sm font-bold uppercase tracking-wide text-ink-900/50">
            Customer &amp; Payment
          </h2>

          <div>
            <label className="label-text">Customer Name</label>
            <input
              required
              className="input-field"
              value={customer.customerName}
              onChange={(e) => setCustomer((c) => ({ ...c, customerName: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Mobile Number</label>
              <input
                required
                className="input-field"
                value={customer.customerMobile}
                onChange={(e) => setCustomer((c) => ({ ...c, customerMobile: e.target.value }))}
              />
            </div>
            <div>
              <label className="label-text">Discount (₹)</label>
              <input
                type="number"
                min={0}
                className="input-field"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="label-text">Address (optional)</label>
            <input
              className="input-field"
              value={customer.customerAddress}
              onChange={(e) => setCustomer((c) => ({ ...c, customerAddress: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Amount Paid (₹)</label>
              <input
                type="number"
                min={0}
                className="input-field"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="label-text">Payment Method</label>
              <select
                className="input-field"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option>Cash</option>
                <option>UPI</option>
                <option>Online</option>
              </select>
            </div>
          </div>

          {paymentMethod !== 'Cash' && (
            <div>
              <label className="label-text">Transaction Number</label>
              <input
                className="input-field font-mono"
                value={transactionNumber}
                onChange={(e) => setTransactionNumber(e.target.value)}
              />
            </div>
          )}

          <div
            className={`rounded-lg px-3.5 py-2.5 text-sm font-semibold ${
              dueAmount > 0 ? 'bg-ledger-red/10 text-ledger-red' : 'bg-ledger-green/10 text-ledger-green'
            }`}
          >
            Balance due: {money(dueAmount)}
          </div>

          <div>
            <label className="label-text">Owner Signature</label>
            <SignaturePad onChange={setSignature} />
          </div>

          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="btn-accent mt-2 py-3"
          >
            {submitting ? 'Processing…' : 'Complete Checkout'} <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default POSCart;
