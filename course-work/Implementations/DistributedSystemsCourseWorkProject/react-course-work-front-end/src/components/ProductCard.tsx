import { useEffect, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import CheckIcon from "@mui/icons-material/Check";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { outlinedButtonSx } from "./admin/adminStyles";

import type { Product } from "../utils/product";
import { API_URL } from "../config";

interface ProductCardProps {
	product: Product;
}

export function ProductCard(props: ProductCardProps) {
	const { user } = useAuth();
	const { add } = useCart();
	const [added, setAdded] = useState(false);
	const [adding, setAdding] = useState(false);
	const [addError, setAddError] = useState<string | null>(null);

	useEffect(() => {
		if (!added) return;
		const timer = setTimeout(() => setAdded(false), 1200);
		return () => clearTimeout(timer);
	}, [added]);

	const handleAdd = async () => {
		setAdding(true);
		setAddError(null);
		const error = await add(props.product.id);
		setAdding(false);
		if (error) setAddError(error);
		else setAdded(true);
	};

	return (
		<Box
			sx={{
				backgroundColor: "rgb(15, 15, 15)",
				width: "100%",
				overflow: "hidden",
				display: "flex",
				flexDirection: "column",
				padding: "8px",
				border: "3px solid rgb(40, 40, 40)",
				borderRadius: "8px",
				"&:hover": {
					borderColor: "rgb(60, 60, 60)",
				},
			}}
		>
			<Box
				component="img"
				src={`${API_URL}/products/${props.product.id}/image`}
				alt={props.product.name}
				sx={{
					width: "100%",
					aspectRatio: "1/1",
					objectFit: "contain",
					display: "block",
					backgroundColor: "rgb(15, 15, 15)",
					borderRadius: "12px",
				}}
			/>

			<Box
				sx={{
					padding: "8px",
					display: "flex",
					flexDirection: "column",
					flexGrow: 1,
					backgroundColor: "rgb(15, 15, 15)",
					textAlign: "right",
					alignItems: "center",
				}}
			>
				<Typography
					sx={{
						fontWeight: "bold",
						fontSize: "16px",
						color: "rgb(200, 200, 200)",
						marginBottom: "8px",
						lineHeight: "20px",
						height: "40px",
						textAlign: "right",
						display: "-webkit-box",
						WebkitLineClamp: 2,
						WebkitBoxOrient: "vertical",
						overflow: "hidden",
					}}
				>
					{props.product.name}
				</Typography>

				<Box
					sx={{
						display: "flex",
						flexDirection: "column",
						flexGrow: 1,
						backgroundColor: "rgb(15, 15, 15)",
					}}
				>
					{props.product.specifications && (
						<Box
							sx={{
								display: "flex",
								flexWrap: "wrap",
								gap: 0.5,
								width: "100%",
								alignSelf: "stretch",
								flexGrow: 1,
								alignContent: "flex-start",
								backgroundColor: "rgb(15, 15, 15)",
							}}
						>
							{Object.entries(props.product.specifications).map(([key, value]) => (
								<Typography
									key={key}
									variant="caption"
									sx={{
										backgroundColor: "rgb(40, 40, 40)",
										color: "#c9d1d9",
										width: "100%",
										padding: "4px 8px",
										borderRadius: "4px",
										border: "2px solid rgb(50, 50, 50)",
										flex: "1 1 auto",
									}}
								>
									{key}: {value}
								</Typography>
							))}
						</Box>
					)}
				</Box>

				<Typography
					sx={{
						fontWeight: "bold",
						fontSize: "16px",
						color: "rgb(200, 200, 200)",
						marginTop: "16px",
						alignSelf: "flex-end",
					}}
				>
					{props.product.price.toFixed(2)} €
				</Typography>

				{user && (
					<>
						<Button
							fullWidth
							variant="outlined"
							sx={{ ...outlinedButtonSx, mt: 2 }}
							disabled={adding}
							startIcon={added ? <CheckIcon /> : <AddShoppingCartIcon />}
							onClick={handleAdd}
						>
							{added ? "Added" : "Add to cart"}
						</Button>
						{addError && <Typography sx={{ color: "rgb(230, 150, 150)", fontSize: "0.8rem", mt: 0.5 }}>{addError}</Typography>}
					</>
				)}
			</Box>
		</Box>
	);
}
