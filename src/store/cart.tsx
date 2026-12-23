import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface Order { id: string; items: string[]; amount: number; code: string; date: string }
interface Ctx {
  cart: string[]; add: (id: string) => void; remove: (id: string) => void; clear: () => void;
  orders: Order[]; addOrder: (o: Order) => void; owned: Set<string>;
  checkout: string[]; setCheckout: (ids: string[]) => void;
}
const C = createContext<Ctx | null>(null);
const CART_KEY = "blanc-cart", ORDERS_KEY = "blanc-orders";

function read<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
function write(key: string, v: unknown) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage blocked */ } }

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [checkout, setCheckout] = useState<string[]>([]);
  useEffect(() => { setCart(read<string[]>(CART_KEY, [])); setOrders(read<Order[]>(ORDERS_KEY, [])); }, []);
  const add = useCallback((id: string) => setCart((c) => { const n = c.includes(id) ? c : [...c, id]; write(CART_KEY, n); return n; }), []);
  const remove = useCallback((id: string) => setCart((c) => { const n = c.filter((x) => x !== id); write(CART_KEY, n); return n; }), []);
  const clear = useCallback(() => { setCart([]); write(CART_KEY, []); }, []);
  const addOrder = useCallback((o: Order) => setOrders((os) => { const n = [o, ...os.filter((x) => x.id !== o.id)]; write(ORDERS_KEY, n); return n; }), []);
  const owned = useMemo(() => new Set(orders.flatMap((o) => o.items)), [orders]);
  const value = useMemo(() => ({ cart, add, remove, clear, orders, addOrder, owned, checkout, setCheckout }), [cart, add, remove, clear, orders, addOrder, owned, checkout]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useCart(): Ctx {
  const v = useContext(C);
  if (!v) throw new Error("useCart outside CartProvider");
  return v;
}
