import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('maisonkay_cart') || '[]'); }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('maisonkay_cart', JSON.stringify(items));
  }, [items]);

  const add = (product, variant = {}) => {
    setItems(prev => {
      const key = `${product.id}-${JSON.stringify(variant)}`;
      const exists = prev.find(i => i.key === key);
      if (exists) return prev.map(i => i.key === key ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { key, product, variant, qty: 1 }];
    });
  };

  const remove = (key) => setItems(prev => prev.filter(i => i.key !== key));
  const updateQty = (key, qty) => {
    if (qty < 1) return remove(key);
    setItems(prev => prev.map(i => i.key === key ? { ...i, qty } : i));
  };
  const clear = () => setItems([]);

  const total = items.reduce((s, i) => s + i.product.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider value={{ items, add, remove, updateQty, clear, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() { return useContext(CartContext); }
