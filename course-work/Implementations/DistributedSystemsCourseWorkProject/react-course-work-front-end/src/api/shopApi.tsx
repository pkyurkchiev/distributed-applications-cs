import { request } from "./adminApi";

export interface CartLine {
	id: number;
	productId: number;
	name: string;
	category: string;
	unitPrice: number;
	currentPrice: number;
	quantity: number;
	isAvailable: boolean;
}

export interface OrderRequest {
	address: string;
	phone: string;
}

const jsonInit = (method: string, body: unknown): RequestInit => ({
	method,
	headers: { "Content-Type": "application/json" },
	body: JSON.stringify(body),
});

export const shopApi = {
	getCart: () => request<CartLine[]>("/cart"),

	addToCart: (productId: number, quantity: number) => request<CartLine[]>("/cart/items", jsonInit("POST", { productId, quantity })),

	setCartQuantity: (lineId: number, quantity: number) => request<CartLine[]>(`/cart/items/${lineId}`, jsonInit("PUT", { quantity })),

	removeFromCart: (lineId: number) => request<CartLine[]>(`/cart/items/${lineId}`, { method: "DELETE" }),

	clearCart: () => request<CartLine[]>("/cart", { method: "DELETE" }),

	placeOrder: (order: OrderRequest) => request<{ orderId: number }>("/orders", jsonInit("POST", order)),
};
