import { Box, Alert, Select, MenuItem } from "@mui/material";
import { useLocation, useSearchParams } from "react-router-dom";
import SortIcon from "@mui/icons-material/Sort";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { StyledProgress, LoaderCenterContainer, SidebarHeading, OutletMainMessage } from "../components/styled/StyledComponents";
import { categoryEndToId } from "../utils/categories";
import { ProductsGrid } from "../components/ProductGrid";
import { productsHook } from "../hooks/productsHook";
import { categoriesHook } from "../hooks/categoriesHook";

const cleanNumber = (value: string | null) => (value !== null && value.trim() !== "" && Number.isFinite(Number(value)) ? value : null);

const sortOptions = [
	{
		value: "price",
		label: "Price (Low-High)",
		icon: <ArrowUpwardIcon fontSize="small" />,
	},
	{
		value: "price_desc",
		label: "Price (High-Low)",
		icon: <ArrowDownwardIcon fontSize="small" />,
	},
	{
		value: "name",
		label: "Name (A-Z)",
		icon: <ArrowUpwardIcon fontSize="small" />,
	},
	{
		value: "name_desc",
		label: "Name (Z-A)",
		icon: <ArrowDownwardIcon fontSize="small" />,
	},
	{ value: "brand", label: "Brand name", icon: null },
	{ value: "newest", label: "Newly added", icon: null },
];

function ProductsPage() {
	const location = useLocation();
	const [searchParams, setSearchParams] = useSearchParams();

	const currentEnd = location.pathname.split("/").filter(Boolean).pop();
	const categoryId = currentEnd ? categoryEndToId[currentEnd] : null;

	const sortBy = searchParams.get("sortBy") ?? "";
	const selectedBrands = searchParams.getAll("brand");
	const minPrice = cleanNumber(searchParams.get("minPrice"));
	const maxPrice = cleanNumber(searchParams.get("maxPrice"));
	const filtersActive = selectedBrands.length > 0 || minPrice !== null || maxPrice !== null;

	const { products, isLoading, isRefreshing, error } = productsHook(categoryId, {
		brands: selectedBrands,
		minPrice,
		maxPrice,
		sortBy,
	});

	const categories = categoriesHook();
	const categoryName = categories.find((c) => c.id === categoryId)?.name ?? products[0]?.category ?? "";

	const handleSortChange = (value: string) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev);
			if (value) next.set("sortBy", value);
			else next.delete("sortBy");
			return next;
		});
	};

	if (isLoading) {
		return (
			<LoaderCenterContainer>
				<StyledProgress size={80} thickness={5} enableTrackSlot />
			</LoaderCenterContainer>
		);
	}

	if (error) {
		return (
			<Box
				sx={{
					display: "flex",
					justifyContent: "center",
					alignItems: "center",
					width: "100%",
				}}
			>
				<Alert
					severity="warning"
					sx={{
						width: "fit-content",
						backgroundColor: "rgb(15, 15, 15)",
						fontSize: "2rem",
						alignItems: "center",
						"& .MuiAlert-icon": {
							fontSize: "3rem",
							marginRight: "16px",
						},
					}}
				>
					{error}
				</Alert>
			</Box>
		);
	}

	return (
		<Box>
			{products.length === 0 && !filtersActive ? (
				<OutletMainMessage textColor="rgb(180, 250, 180)">This category has no products yet</OutletMainMessage>
			) : (
				<>
					{categoryName && <SidebarHeading>{categoryName}</SidebarHeading>}

					<Box sx={{ display: "flex", justifyContent: "flex-end" }}>
						<Select
							value={sortBy}
							onChange={(e) => handleSortChange(e.target.value)}
							displayEmpty
							size="small"
							renderValue={(value) => (
								<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
									<SortIcon sx={{ color: "rgb(150, 150, 150)" }} />
									{sortOptions.find((o) => o.value === value)?.label ?? "Sort by"}
								</Box>
							)}
							MenuProps={{
								disableScrollLock: true,
								slotProps: {
									paper: {
										sx: {
											backgroundColor: "rgb(25, 25, 25)",
											border: "1px solid rgb(60, 60, 60)",
											marginTop: "4px",
											"& .MuiMenuItem-root": {
												justifyContent: "center",
												color: "rgb(200, 200, 200)",
												gap: 1,
												"&:hover": {
													backgroundColor: "rgb(45, 45, 45)",
												},
												"&.Mui-selected": {
													backgroundColor: "rgb(50, 50, 50)",
												},
												"&.Mui-selected:hover": {
													backgroundColor: "rgb(50, 50, 50)",
												},
											},
										},
									},
								},
							}}
							sx={{
								color: "rgb(200, 200, 200)",
								minWidth: 200,
								borderRadius: "8px",
								marginTop: "16px",
								display: "flex",
								justifyContent: "flex-end",
								textAlign: "center",
								backgroundColor: "rgb(25, 25, 25)",
								"& .MuiOutlinedInput-notchedOutline": {
									borderColor: "rgb(60, 60, 60)",
								},
								"&:hover .MuiOutlinedInput-notchedOutline": {
									borderColor: "rgb(60, 60, 60)",
								},
								"&.Mui-focused .MuiOutlinedInput-notchedOutline": {
									borderColor: "rgb(60, 60, 60)",
								},
								"& .MuiSelect-icon": {
									color: "rgb(200, 200, 200)",
								},
							}}
						>
							{sortOptions.map((o) => (
								<MenuItem key={o.value} value={o.value}>
									{o.icon}
									{o.label}
								</MenuItem>
							))}
							<MenuItem value="">Reset sorting</MenuItem>
						</Select>
					</Box>

					{products.length === 0 ? (
						<OutletMainMessage textColor="rgb(250, 180, 180)">No products match the selected filters</OutletMainMessage>
					) : (
						<Box sx={{ opacity: isRefreshing ? 0.5 : 1, transition: "opacity 0.15s" }}>
							<ProductsGrid key={searchParams.toString()} products={products} />
						</Box>
					)}
				</>
			)}
		</Box>
	);
}

export default ProductsPage;
