import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import { useAuth } from '../auth/AuthProvider.jsx';
import { MAX_QUANTITY, parseCart } from './storage.js';

const CartContext = createContext(null);
const CHANGE_EVENT = 'gadget-hub-cart-change';
const UNAVAILABLE = 'storage-unavailable';

function subscribe(onChange) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const key = user ? 'gadget-hub-cart:' + user.id : null;
  const [writeError, setWriteError] = useState(null);
  const getSnapshot = useCallback(() => {
    if (!key) return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return UNAVAILABLE;
    }
  }, [key]);
  const raw = useSyncExternalStore(subscribe, getSnapshot);
  const items = useMemo(() => parseCart(raw), [raw]);
  const error = raw === UNAVAILABLE || writeError?.key === key
    ? 'Не удалось сохранить корзину. Разрешите хранение данных в настройках браузера и попробуйте ещё раз.'
    : '';

  function update(transform) {
    if (!key) return;
    try {
      const current = parseCart(localStorage.getItem(key));
      const next = transform(current);
      if (next.length) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
      setWriteError(null);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      setWriteError({ key });
    }
  }

  function changeQuantity(productId, delta) {
    update((current) => {
      const previous = current.find((item) => item.productId === productId)?.quantity ?? 0;
      const quantity = Math.max(0, Math.min(MAX_QUANTITY, previous + delta));
      if (!quantity) return current.filter((item) => item.productId !== productId);
      if (previous) {
        return current.map((item) => item.productId === productId ? { productId, quantity } : item);
      }
      return [...current, { productId, quantity }];
    });
  }

  function remove(productIds) {
    update((current) => current.filter((item) => !productIds.includes(item.productId)));
  }

  const count = items.reduce((total, item) => total + item.quantity, 0);
  return (
    <CartContext.Provider value={{ items, count, error, changeQuantity, remove }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
