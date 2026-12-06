import { API_URL } from "../config";
import type { Product } from "../utils/product";

export interface Category {
	id: number;
	name: string;
}

export interface ProductInput {
	name: string;
	brand: string;
	categoryId: number;
	description: string;
	price: number;
	specifications: Record<string, string>;
}

export type OrderStatus = "Pending" | "Approved" | "Declined";

export interface OrderItem {
	id: number;
	productId: number;
	productName: string;
	category: string;
	quantity: number;
	unitPrice: number;
}

export interface Order {
	id: number;
	username: string;
	email: string;
	phone: string;
	address: string;
	createdAt: string;
	status: OrderStatus;
	total: number;
	items: OrderItem[];
}

async function readError(response: Response): Promise<string> {
	if (response.status === 401) return "Your session has expired. Please log in again.";
	if (response.status === 403) return "You don't have permission to do this.";

	const text = await response.text();
	try {
		const data = JSON.parse(text);
		if (typeof data === "string") return data;
		if (data?.errors && typeof data.errors === "object") return (Object.values(data.errors) as string[][]).flat().join(" ");
		if (data?.title) return data.title;
	} catch {
		// not JSON
	}
	return text || `Request failed (${response.status}).`;
}

export function errorMessage(error: unknown): string {
	return error instanceof Error ? error.message : "Something went wrong.";
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
	const response = await fetch(`${API_URL}${path}`, { credentials: "include", ...init });
	if (!response.ok) throw new Error(await readError(response));

	const text = response.status === 204 ? "" : await response.text();
	return (text ? JSON.parse(text) : undefined) as T;
}

const jsonInit = (method: string, body: unknown): RequestInit => ({
	method,
	headers: { "Content-Type": "application/json" },
	body: JSON.stringify(body),
});

const MAX_IMAGE_BYTES = 5_000_000;

export const adminApi = {
	listProducts: (search: string, signal?: AbortSignal) => {
		const params = new URLSearchParams({ includeDeleted: "true" });
		if (search) params.set("search", search);
		return request<Product[]>(`/products?${params}`, { signal });
	},

	listOrders: (signal?: AbortSignal) => request<Order[]>("/orders", { signal }),

	setOrderStatus: (id: number, status: OrderStatus) => request<void>(`/orders/${id}/status`, jsonInit("PUT", { status })),

	deleteOrder: (id: number) => request<void>(`/orders/${id}`, { method: "DELETE" }),

	listCategories: (signal?: AbortSignal) => request<Category[]>("/products/categories", { signal }),

	createProduct: (body: ProductInput) => request<Product>("/products", jsonInit("POST", body)),

	updateProduct: (id: number, body: ProductInput) => request<void>(`/products/${id}`, jsonInit("PUT", body)),

	deleteProduct: (id: number) => request<void>(`/products/${id}`, { method: "DELETE" }),

	restoreProduct: (id: number) => request<void>(`/products/${id}/restore`, { method: "PUT" }),

	generateImage: (id: number) => request<unknown>(`/products/${id}/generate-image`, { method: "POST" }),

	uploadImage: (id: number, blob: Blob) => {
		if (blob.size === 0 || blob.size > MAX_IMAGE_BYTES) {
			return Promise.reject(new Error("The image must be between 1 byte and 5 MB."));
		}
		const form = new FormData();
		form.append("file", blob, "image.jpg");
		return request<void>(`/products/${id}/upload-image`, { method: "POST", body: form });
	},
};
