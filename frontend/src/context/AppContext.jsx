import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as productsApi from '../api/products.js';
import * as shopApi from '../api/shopProfile.js';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [shopProfile, setShopProfile] = useState(null);
  const [cart, setCart] = useState([]); // [{ productId, name, code, price, stockQuantity, quantity }]
  const [toasts, setToasts] = useState([]);

  const pushToast = useCallback((message, type = 'info') => {
    const id = crypto.randomUUID();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const refreshProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const data = await productsApi.fetchProducts();
      setProducts(data);
    } catch (err) {
      pushToast(err.message, 'error');
    } finally {
      setProductsLoading(false);
    }
  }, [pushToast]);

  const refreshShopProfile = useCallback(async () => {
    try {
      const data = await shopApi.fetchShopProfile();
      setShopProfile(data);
    } catch (err) {
      pushToast(err.message, 'error');
    }
  }, [pushToast]);

  useEffect(() => {
    refreshProducts();
    refreshShopProfile();
  }, [refreshProducts, refreshShopProfile]);

  // --- Cart operations -----------------------------------------------
  const addToCart = useCallback(
    (product, quantity = 1) => {
      if (product.stockQuantity <= 0) {
        pushToast(`${product.name} is out of stock`, 'error');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === product._id);
        if (existing) {
          const nextQty = existing.quantity + quantity;
          if (nextQty > product.stockQuantity) {
            pushToast(`Only ${product.stockQuantity} units of ${product.name} available`, 'error');
            return prev;
          }
          return prev.map((i) =>
            i.productId === product._id ? { ...i, quantity: nextQty } : i
          );
        }
        return [
          ...prev,
          {
            productId: product._id,
            name: product.name,
            code: product.code,
            price: product.price,
            stockQuantity: product.stockQuantity,
            quantity,
          },
        ];
      });
    },
    [pushToast]
  );

  const updateCartQuantity = useCallback(
    (productId, quantity) => {
      setCart((prev) =>
        prev.map((i) => {
          if (i.productId !== productId) return i;
          const clamped = Math.max(1, Math.min(quantity, i.stockQuantity));
          if (quantity > i.stockQuantity) {
            pushToast(`Only ${i.stockQuantity} units of ${i.name} available`, 'error');
          }
          return { ...i, quantity: clamped };
        })
      );
    },
    [pushToast]
  );

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartTotals = useMemo(() => {
    const subTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return { subTotal: Math.round(subTotal * 100) / 100, itemCount: cart.length };
  }, [cart]);

  const value = {
    products,
    productsLoading,
    refreshProducts,
    shopProfile,
    refreshShopProfile,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartTotals,
    toasts,
    pushToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
