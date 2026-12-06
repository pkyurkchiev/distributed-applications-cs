import { useEffect, useState } from "react";
import { API_URL } from "../config";

export function brandsHook(categoryId: number | null) {
	const [brands, setBrands] = useState<string[]>([]);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		if (!categoryId) {
			setBrands([]);
			return;
		}

		const fetchBrands = async () => {
			setIsLoading(true);
			try {
				const response = await fetch(`${API_URL}/products/brands?categoryIds=${categoryId}`);
				if (response.ok) {
					const data = await response.json();
					setBrands(data);
				}
			} catch (error) {
				console.error("Error: ", error);
			} finally {
				setIsLoading(false);
			}
		};

		fetchBrands();
	}, [categoryId]);

	return { brands, isLoading };
}
