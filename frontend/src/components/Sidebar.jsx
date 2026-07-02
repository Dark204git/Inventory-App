import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutGrid, ShoppingCart, ReceiptText, Store, Package } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Inventory', icon: LayoutGrid, end: true },
  { to: '/pos', label: 'POS Cart', icon: ShoppingCart },
  { to: '/invoices', label: 'Invoices', icon: ReceiptText },
  { to: '/shop-profile', label: 'Shop Profile', icon: Store },
];

const Sidebar = () => {
  const { cart, shopProfile } = useApp();

  return (
    <aside
      data-no-print
      className="sticky top-0 flex h-screen w-64 flex-shrink-0 flex-col justify-between
        bg-ink-950 px-4 py-6 text-paper-100"
    >
      <div>
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brass-500">
            <Package size={20} className="text-white" />
          </div>
          <div>
            <p className="font-display text-base font-bold leading-tight">
              {shopProfile?.shopName || 'Ledger'}
            </p>
            <p className="text-[11px] font-medium uppercase tracking-widest text-paper-100/40">
              Inventory Desk
            </p>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium
                transition ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-paper-100/60 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
              {to === '/pos' && cart.length > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-brass-500 px-1 text-[11px] font-bold text-white">
                  {cart.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 text-xs text-paper-100/50">
        <p className="font-semibold text-paper-100/80">v1.0 &middot; Local Ledger</p>
        <p className="mt-0.5">Product Inventory &amp; Receipt Manager</p>
      </div>
    </aside>
  );
};

export default Sidebar;
