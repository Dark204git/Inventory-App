import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Printer, Download, ReceiptText } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import * as receiptsApi from '../api/receipts.js';
import InvoiceReceipt from '../components/InvoiceReceipt.jsx';
import ClearDueModal from '../components/ClearDueModal.jsx';
import ReturnModal from '../components/ReturnModal.jsx';

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const STATUS_TABS = ['All', 'Paid', 'Partially Paid'];

const Invoices = () => {
  const { shopProfile, refreshProducts, pushToast } = useApp();
  const location = useLocation();

  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [selectedId, setSelectedId] = useState(location.state?.openReceiptId || null);
  const [showClearDue, setShowClearDue] = useState(false);
  const [showReturn, setShowReturn] = useState(false);

  const loadReceipts = async () => {
    setLoading(true);
    try {
      const data = await receiptsApi.fetchReceipts();
      setReceipts(data);
      if (!selectedId && data.length > 0) setSelectedId(data[0]._id);
    } catch (err) {
      pushToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReceipts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return receipts.filter((r) => {
      const matchesSearch =
        !q ||
        r.invoiceNumber.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.customerMobile.toLowerCase().includes(q);
      const matchesStatus = status === 'All' || r.paymentStatus === status;
      return matchesSearch && matchesStatus;
    });
  }, [receipts, search, status]);

  const selected = receipts.find((r) => r._id === selectedId) || filtered[0];

  const handlePrint = () => window.print();

  const handleClearDue = async (amount) => {
    try {
      const updated = await receiptsApi.clearDue(selected._id, amount);
      setReceipts((rs) => rs.map((r) => (r._id === updated._id ? updated : r)));
      pushToast('Payment recorded', 'success');
      setShowClearDue(false);
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  const handleReturn = async (returns) => {
    try {
      const updated = await receiptsApi.processReturn(selected._id, returns);
      setReceipts((rs) => rs.map((r) => (r._id === updated._id ? updated : r)));
      pushToast('Return processed and stock restocked', 'success');
      setShowReturn(false);
      refreshProducts(); // reflect restocked inventory instantly
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  const handleExport = async (range) => {
    try {
      const result = await receiptsApi.exportSalesData(range);
      const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales-${range}-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast(`${range[0].toUpperCase() + range.slice(1)}ly sales sheet downloaded`, 'success');
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div data-no-print className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900">Invoices &amp; History</h1>
          <p className="mt-1 text-sm text-ink-900/50">{receipts.length} invoices on record</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => handleExport('day')} className="btn-ghost text-xs">
            <Download size={14} /> Daily
          </button>
          <button onClick={() => handleExport('week')} className="btn-ghost text-xs">
            <Download size={14} /> Weekly
          </button>
          <button onClick={() => handleExport('month')} className="btn-ghost text-xs">
            <Download size={14} /> Monthly
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
        {/* Left: ledger list */}
        <div data-no-print className="card-surface flex h-[calc(100vh-180px)] flex-col p-4">
          <div className="relative mb-3">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-900/30" />
            <input
              className="input-field pl-9"
              placeholder="Search invoice, name, mobile…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="mb-3 flex gap-1.5">
            {STATUS_TABS.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`flex-1 rounded-full px-2 py-1.5 text-xs font-semibold transition ${
                  status === s ? 'bg-ink-950 text-white' : 'bg-paper-200 text-ink-900/50 hover:bg-paper-200/80'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-paper-200" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <ReceiptText size={26} className="mb-2 text-ink-900/20" />
                <p className="text-xs font-medium text-ink-900/40">No invoices found</p>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {filtered.map((r) => (
                  <button
                    key={r._id}
                    onClick={() => setSelectedId(r._id)}
                    className={`flex flex-col rounded-xl border px-3.5 py-3 text-left transition ${
                      selected?._id === r._id
                        ? 'border-brass-500 bg-brass-50'
                        : 'border-transparent bg-paper-200/60 hover:bg-paper-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-ink-900">{r.invoiceNumber}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          r.paymentStatus === 'Paid'
                            ? 'bg-ledger-green/10 text-ledger-green'
                            : 'bg-ledger-amber/10 text-ledger-amber'
                        }`}
                      >
                        {r.paymentStatus}
                      </span>
                    </div>
                    <span className="mt-1 text-sm font-semibold text-ink-900">{r.customerName}</span>
                    <div className="mt-1 flex items-center justify-between text-xs text-ink-900/40">
                      <span>{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
                      <span className="font-mono font-semibold text-ink-900/70">{money(r.grandTotal)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: detailed receipt */}
        <div className="flex flex-col items-center">
          {selected ? (
            <>
              <div data-no-print className="mb-4 flex w-full max-w-xl justify-end">
                <button onClick={handlePrint} className="btn-primary text-xs">
                  <Printer size={14} /> Print / Download
                </button>
              </div>
              <InvoiceReceipt
                receipt={selected}
                shopProfile={shopProfile}
                onOpenClearDue={() => setShowClearDue(true)}
                onOpenReturn={() => setShowReturn(true)}
              />
            </>
          ) : (
            <div className="flex h-96 items-center justify-center text-sm text-ink-900/40">
              Select an invoice to view details
            </div>
          )}
        </div>
      </div>

      {showClearDue && selected && (
        <ClearDueModal receipt={selected} onClose={() => setShowClearDue(false)} onSubmit={handleClearDue} />
      )}
      {showReturn && selected && (
        <ReturnModal receipt={selected} onClose={() => setShowReturn(false)} onSubmit={handleReturn} />
      )}
    </div>
  );
};

export default Invoices;
