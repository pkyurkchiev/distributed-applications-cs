import { useEffect, useState } from "react";
import { adminApi, type Category } from "../api/adminApi";

let cached: Category[] | null = null;

export function categoriesHook() {
	const [categories, setCategories] = useState<Category[]>(cached ?? []);

	useEffect(() => {
		if (cached) return;
		let cancelled = false;
		adminApi
			.listCategories()
			.then((list) => {
				cached = list;
				if (!cancelled) setCategories(list);
			})
			.catch(() => {});
		return () => {
			cancelled = true;
		};
	}, []);

	return categories;
}
