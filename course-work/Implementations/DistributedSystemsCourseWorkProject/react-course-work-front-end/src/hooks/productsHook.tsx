import { useEffect, useState } from "react";
import { API_URL } from "../config";
import type { Product } from "../utils/product";

export interface ProductFilters {
	brands: string[];
	minPrice: string | null;
	maxPrice: string | null;
	sortBy: string;
}

export function productsHook(categoryId: number | null, filters: ProductFilters) {
	const filtersKey = JSON.stringify(filters);

	const [data, setData] = useState<{ categoryId: number | null; products: Product[] } | null>(null);
	const [isFetching, setIsFetching] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!categoryId) {
			setData({ categoryId, products: [] });
			setIsFetching(false);
			return;
		}

		const controller = new AbortController();
		const f: ProductFilters = JSON.parse(filtersKey);

		const params = new URLSearchParams({ categoryIds: String(categoryId) });
		f.brands.forEach((b) => params.append("brand", b));
		if (f.minPrice) params.set("minPrice", f.minPrice);
		if (f.maxPrice) params.set("maxPrice", f.maxPrice);
		if (f.sortBy) params.set("sortBy", f.sortBy);

		const load = async () => {
			setIsFetching(true);
			setError(null);

			try {
				const response = await fetch(`${API_URL}/products?${params}`, { signal: controller.signal });
				if (!response.ok) throw new Error("An error occurred while trying to load the products.");
				setData({ categoryId, products: await response.json() });
			} catch (err) {
				if (err instanceof DOMException && err.name === "AbortError") return;
				if (err instanceof Error) setError(err.message);
			} finally {
				if (!controller.signal.aborted) setIsFetching(false);
			}
		};

		load();
		return () => controller.abort();
	}, [categoryId, filtersKey]);

	const hasData = data !== null && data.categoryId === categoryId;

	return {
		products: hasData ? (data?.products ?? []) : [],
		isLoading: isFetching && !hasData,
		isRefreshing: isFetching && hasData,
		error,
	};
}
