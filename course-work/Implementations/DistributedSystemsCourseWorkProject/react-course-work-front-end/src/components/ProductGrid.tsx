import { useState } from "react";
import { Pagination, Box, Typography } from "@mui/material";
import { ProductCard } from "../components/ProductCard";
import type { Product } from "../utils/product";

interface ProductsGridProps {
	products: Product[];
}

export function ProductsGrid({ products }: ProductsGridProps) {
	const [currentPage, setCurrentPage] = useState(1);

	const itemsPerPage = 10;
	const indexOfLastItem = currentPage * itemsPerPage;
	const indexOfFirstItem = indexOfLastItem - itemsPerPage;
	const currentProducts = products.slice(indexOfFirstItem, indexOfLastItem);
	const totalPages = Math.ceil(products.length / itemsPerPage);

	const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
		setCurrentPage(value);
		window.scrollTo(0, 0);
	};

	if (products.length === 0) {
		return <Typography sx={{ color: "gray" }}>Няма намерени продукти.</Typography>;
	}

	return (
		<>
			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: {
						xs: "1fr",
						sm: "repeat(2, 1fr)",
						md: "repeat(4, 1fr)",
						lg: "repeat(5, 1fr)",
					},
					gridAutoRows: "1fr",
					gap: 3,
					padding: "24px 0",
				}}
			>
				{currentProducts.map((product) => (
					<ProductCard key={product.id} product={product} />
				))}
			</Box>

			{totalPages > 1 && (
				<Box
					sx={{
						display: "flex",
						justifyContent: "center",
						marginTop: "50px",
						marginBottom: "25px",
					}}
				>
					<Pagination
						count={totalPages}
						page={currentPage}
						onChange={handlePageChange}
						sx={{
							"& .MuiPaginationItem-root": {
								height: "35px",
								minWidth: "35px",
								borderRadius: "24px",
								fontSize: "1.15rem",
								color: "rgb(200, 200, 200)",
								borderColor: "rgb(200, 200, 200)",
								backgroundColor: "rgb(20, 20, 20)",
							},
							"& .MuiPaginationItem-root:hover": {
								backgroundColor: "rgb(80, 80, 80)",
							},
							"& .Mui-selected": {
								backgroundColor: "rgb(200, 200, 200) !important",
								color: "rgb(50, 50, 50)",
								fontSize: "1.25rem",
								fontWeight: "bold",
							},
							"& .MuiPaginationItem-icon": {
								fontSize: "2rem",
							},
						}}
					/>
				</Box>
			)}
		</>
	);
}
