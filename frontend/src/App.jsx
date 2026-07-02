import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import ToastStack from './components/ToastStack.jsx';
import Inventory from './pages/Inventory.jsx';
import POSCart from './pages/POSCart.jsx';
import Invoices from './pages/Invoices.jsx';
import ShopProfilePage from './pages/ShopProfile.jsx';

const App = () => {
  return (
    <div className="flex min-h-screen bg-paper">
      <Sidebar />
      <main className="min-w-0 flex-1 px-6 py-6 lg:px-10 lg:py-8">
        <Routes>
          <Route path="/" element={<Inventory />} />
          <Route path="/pos" element={<POSCart />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/shop-profile" element={<ShopProfilePage />} />
        </Routes>
      </main>
      <ToastStack />
    </div>
  );
};

export default App;
