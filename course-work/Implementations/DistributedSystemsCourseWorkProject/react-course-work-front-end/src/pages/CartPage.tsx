import { useState } from "react";
import { Alert, Avatar, Box, Button, IconButton, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteIcon from "@mui/icons-material/Delete";
import ImageNotSupportedIcon from "@mui/icons-material/ImageNotSupported";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import { errorMessage } from "../api/adminApi";
import { shopApi } from "../api/shopApi";
import { useCart } from "../context/CartContext";
import { OutletMainMessage, SidebarHeading } from "../components/styled/StyledComponents";
import { adminFieldSx, outlinedButtonSx, primaryButtonSx, qtyButtonSx } from "../components/admin/adminStyles";

const isValidPhone = (value: string) => /^\+?[0-9 ()-]{6,20}$/.test(value) && (value.match(/\d/g)?.length ?? 0) >= 6;

function CartPage() {
	const navigate = useNavigate();
	const { items, busy, setQuantity, remove, clear, reload } = useCart();

	const [address, setAddress] = useState("");
	const [phone, setPhone] = useState("");
	const [errors, setErrors] = useState<{ address?: string; phone?: string }>({});
	const [cartError, setCartError] = useState<string | null>(null);
	const [isOrdering, setIsOrdering] = useState(false);
	const [orderError, setOrderError] = useState<string | null>(null);
	const [orderedId, setOrderedId] = useState<number | null>(null);

	const pieces = items.reduce((sum, i) => sum + i.quantity, 0);
	const total = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
	const hasProblem = items.some((i) => !i.isAvailable);

	const run = async (action: Promise<string | null>) => {
		setCartError(null);
		const error = await action;
		if (error) setCartError(error);
	};

	const handleOrder = async () => {
		const next: typeof errors = {};
		if (address.trim().length < 5) next.address = "Enter your delivery address.";
		if (!isValidPhone(phone.trim())) next.phone = "Enter a valid phone number, for example +359 888 123 456.";
		setErrors(next);
		if (Object.keys(next).length > 0) return;

		setIsOrdering(true);
		setOrderError(null);
		try {
			const result = await shopApi.placeOrder({ address: address.trim(), phone: phone.trim() });
			await reload();
			setOrderedId(result.orderId);
		} catch (err) {
			setOrderError(errorMessage(err));
			await reload();
		} finally {
			setIsOrdering(false);
		}
	};

	if (orderedId !== null) {
		return (
			<Box sx={{ p: 3 }}>
				<SidebarHeading>Order placed</SidebarHeading>
				<OutletMainMessage textColor="rgb(180, 250, 180)">Thank you! Your order #{orderedId} was placed.</OutletMainMessage>
				<Typography sx={{ color: "rgb(170, 170, 170)", textAlign: "center", mt: 1 }}>
					We will contact you on {phone.trim()}.
				</Typography>
				<Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
					<Button variant="contained" sx={primaryButtonSx} onClick={() => navigate("/")}>
						Continue shopping
					</Button>
				</Box>
			</Box>
		);
	}

	if (items.length === 0) {
		return (
			<Box sx={{ p: 3 }}>
				<SidebarHeading>Cart</SidebarHeading>
				<OutletMainMessage textColor="rgb(200, 200, 200)">Your cart is empty</OutletMainMessage>
			</Box>
		);
	}

	return (
		<Box sx={{ p: 3, maxWidth: 1100, mx: "auto" }}>
			<SidebarHeading>Cart</SidebarHeading>

			<Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 360px" }, gap: 3, mt: 3, alignItems: "start" }}>
				<Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
					{cartError && <Alert severity="error">{cartError}</Alert>}

					{items.map((line) => {
						const priceChanged = line.isAvailable && line.currentPrice !== line.unitPrice;
						return (
							<Box
								key={line.id}
								sx={{
									display: "flex",
									gap: 2,
									alignItems: "center",
									flexWrap: "wrap",
									p: 2,
									border: "1px solid rgb(40, 40, 40)",
									borderRadius: "8px",
									backgroundColor: "rgb(20, 20, 20)",
								}}
							>
								<Avatar
									variant="rounded"
									src={`${API_URL}/products/${line.productId}/image`}
									sx={{ width: 96, height: 96, bgcolor: "rgb(15, 15, 15)", "& .MuiAvatar-img": { objectFit: "contain" } }}
								>
									<ImageNotSupportedIcon sx={{ color: "rgb(100, 100, 100)" }} />
								</Avatar>

								<Box sx={{ flex: "1 1 180px", minWidth: 0 }}>
									<Typography sx={{ color: "rgb(240, 240, 240)", fontWeight: 600 }}>{line.name}</Typography>
									<Typography
										sx={{
											color: "rgb(140, 140, 140)",
											fontSize: "0.8rem",
											textTransform: "uppercase",
											letterSpacing: 1,
										}}
									>
										{line.category}
									</Typography>
									<Typography sx={{ color: "rgb(180, 180, 180)", fontSize: "0.9rem", mt: 0.5 }}>
										{line.unitPrice.toFixed(2)} € each
									</Typography>
									{priceChanged && (
										<Typography sx={{ color: "rgb(230, 200, 130)", fontSize: "0.8rem" }}>
											Price when added. Now: {line.currentPrice.toFixed(2)} €
										</Typography>
									)}
									{!line.isAvailable && (
										<Typography sx={{ color: "rgb(230, 150, 150)", fontSize: "0.85rem" }}>
											This product is no longer available
										</Typography>
									)}
								</Box>

								<Box
									sx={{ display: "flex", alignItems: "center", border: "1px solid rgb(70, 70, 70)", borderRadius: "8px" }}
								>
									<IconButton
										aria-label="Decrease"
										disabled={busy || !line.isAvailable || line.quantity <= 1}
										onClick={() => run(setQuantity(line.id, line.quantity - 1))}
										sx={qtyButtonSx}
									>
										<RemoveIcon />
									</IconButton>
									<Typography sx={{ minWidth: 40, textAlign: "center", color: "rgb(230, 230, 230)" }}>
										{line.quantity}
									</Typography>
									<IconButton
										aria-label="Increase"
										disabled={busy || !line.isAvailable}
										onClick={() => run(setQuantity(line.id, line.quantity + 1))}
										sx={qtyButtonSx}
									>
										<AddIcon />
									</IconButton>
								</Box>

								<Typography sx={{ minWidth: 90, textAlign: "right", color: "rgb(230, 230, 230)", fontWeight: 600 }}>
									{(line.unitPrice * line.quantity).toFixed(2)} €
								</Typography>

								<IconButton
									aria-label="Remove from cart"
									disabled={busy}
									onClick={() => run(remove(line.id))}
									sx={{ color: "rgb(230, 150, 150)" }}
								>
									<DeleteIcon />
								</IconButton>
							</Box>
						);
					})}
				</Box>

				<Box
					sx={{
						display: "flex",
						flexDirection: "column",
						gap: 2,
						p: 3,
						border: "3px solid rgb(40, 40, 40)",
						borderRadius: "8px",
						backgroundColor: "rgb(20, 20, 20)",
					}}
				>
					<Typography sx={{ color: "rgb(240, 240, 240)", fontSize: "1.2rem", fontWeight: 600 }}>Delivery details</Typography>

					{orderError && <Alert severity="error">{orderError}</Alert>}

					<TextField
						label="Address"
						value={address}
						onChange={(e) => setAddress(e.target.value)}
						multiline
						minRows={2}
						required
						fullWidth
						autoComplete="street-address"
						error={!!errors.address}
						helperText={errors.address}
						slotProps={{ htmlInput: { maxLength: 300 } }}
						sx={adminFieldSx}
					/>
					<TextField
						label="Phone number"
						type="tel"
						value={phone}
						onChange={(e) => setPhone(e.target.value)}
						required
						fullWidth
						autoComplete="tel"
						error={!!errors.phone}
						helperText={errors.phone ?? "We will call you on this number."}
						slotProps={{ htmlInput: { maxLength: 32 } }}
						sx={adminFieldSx}
					/>

					<Box sx={{ display: "flex", justifyContent: "space-between", color: "rgb(200, 200, 200)" }}>
						<Typography>{pieces} pcs</Typography>
						<Typography sx={{ fontWeight: 600, fontSize: "1.2rem" }}>{total.toFixed(2)} €</Typography>
					</Box>

					{hasProblem && (
						<Typography sx={{ color: "rgb(230, 150, 150)", fontSize: "0.85rem" }}>
							Remove unavailable products to place the order.
						</Typography>
					)}

					<Button variant="contained" sx={primaryButtonSx} onClick={handleOrder} disabled={isOrdering || busy || hasProblem}>
						{isOrdering ? "Placing order..." : "Place order"}
					</Button>
					<Button variant="outlined" sx={outlinedButtonSx} onClick={() => run(clear())} disabled={isOrdering || busy}>
						Clear cart
					</Button>
				</Box>
			</Box>
		</Box>
	);
}

export default CartPage;
