import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dr_cart") || "[]");
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("dr_cart", JSON.stringify(items));
  }, [items]);

  const addProduct = (product) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === product.id);
      if (found) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: Math.min(99, i.qty + 1) } : i));
      }
      return [
        ...prev,
        {
          id: product._id,
          name: product.name,
          price: product.price,
          image_url: product.image_url,
          weight: product.weight,
          qty: 1,
        },
      ];
    });
  };

  const inc = (id) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.min(99, i.qty + 1) } : i)));
  const dec = (id) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0));
  const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
  const clear = () => setItems([]);

  const total = useMemo(() => items.reduce((s, i) => s + i.price * i.qty, 0), [items]);
  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);

  return (
    <CartContext.Provider value={{ items, isOpen, setIsOpen, addProduct, inc, dec, remove, clear, total, count }}>
      {children}
    </CartContext.Provider>
  );
}
