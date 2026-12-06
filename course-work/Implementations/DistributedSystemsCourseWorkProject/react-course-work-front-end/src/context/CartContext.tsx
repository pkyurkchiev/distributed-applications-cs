import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { errorMessage } from "../api/adminApi";
import { shopApi, type CartLine } from "../api/shopApi";
import { useAuth } from "./AuthContext";

interface CartContextValue {
	items: CartLine[];
	count: number;
	busy: boolean;
	add: (productId: number, quantity?: number) => Promise<string | null>;
	setQuantity: (lineId: number, quantity: number) => Promise<string | null>;
	remove: (lineId: number) => Promise<string | null>;
	clear: () => Promise<string | null>;
	reload: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
	const { user } = useAuth();
	const username = user?.username ?? null;

	const [items, setItems] = useState<CartLine[]>([]);
	const [pending, setPending] = useState(0);
	const sequence = useRef(0);

	// зареждане на количката на логнатия акаунт
	useEffect(() => {
		if (!username) {
			setItems([]);
			return;
		}
		let cancelled = false;
		shopApi
			.getCart()
			.then((lines) => {
				if (!cancelled) setItems(lines);
			})
			.catch(() => {
				// остава празна, ще се зареди при следващата операция
			});
		return () => {
			cancelled = true;
		};
	}, [username]);

	const reload = useCallback(async () => {
		const id = ++sequence.current;
		try {
			const lines = await shopApi.getCart();
			if (id === sequence.current) setItems(lines);
		} catch {
			// остават текущите редове
		}
	}, []);

	// всяка операция връща новата количка; ако са тръгнали две, важи само последната
	const mutate = useCallback(async (action: () => Promise<CartLine[]>): Promise<string | null> => {
		const id = ++sequence.current;
		setPending((n) => n + 1);
		try {
			const lines = await action();
			if (id === sequence.current) setItems(lines);
			return null;
		} catch (err) {
			return errorMessage(err);
		} finally {
			setPending((n) => n - 1);
		}
	}, []);

	const add = useCallback((productId: number, quantity = 1) => mutate(() => shopApi.addToCart(productId, quantity)), [mutate]);
	const setQuantity = useCallback(
		(lineId: number, quantity: number) => mutate(() => shopApi.setCartQuantity(lineId, quantity)),
		[mutate],
	);
	const remove = useCallback((lineId: number) => mutate(() => shopApi.removeFromCart(lineId)), [mutate]);
	const clear = useCallback(() => mutate(() => shopApi.clearCart()), [mutate]);

	const count = items.reduce((sum, i) => sum + i.quantity, 0);

	return (
		<CartContext.Provider value={{ items, count, busy: pending > 0, add, setQuantity, remove, clear, reload }}>
			{children}
		</CartContext.Provider>
	);
}

export function useCart() {
	const ctx = useContext(CartContext);
	if (!ctx) throw new Error("useCart must be used inside CartProvider");
	return ctx;
}
