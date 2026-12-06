import { useEffect, useState } from "react";
import { API_URL } from "../config";

export const PRICE_STEP = 50;

export function priceRangeHook(categoryId: number | null) {
	const [range, setRange] = useState<[number, number]>([0, 0]);

	useEffect(() => {
		setRange([0, 0]);

		if (!categoryId) return;

		const controller = new AbortController();

		const fetchRange = async () => {
			try {
				const response = await fetch(`${API_URL}/products/price-range?categoryIds=${categoryId}`, {
					signal: controller.signal,
				});
				if (!response.ok) return;

				const data: { min: number; max: number } = await response.json();
				setRange([Math.floor(data.min / PRICE_STEP) * PRICE_STEP, Math.ceil(data.max / PRICE_STEP) * PRICE_STEP]);
			} catch (error) {
				if (error instanceof DOMException && error.name === "AbortError") return;
				console.error("Error: ", error);
			}
		};

		fetchRange();

		return () => controller.abort();
	}, [categoryId]);

	return range;
}
