import { Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import ImageNotSupportedIcon from "@mui/icons-material/ImageNotSupported";
import { API_URL } from "../../config";
import type { Order, OrderStatus } from "../../api/adminApi";
import { dialogPaperSx, outlinedButtonSx } from "./adminStyles";

export function StatusChip({ status }: { status: OrderStatus }) {
	const styles: Record<OrderStatus, { color: string; borderColor: string }> = {
		Pending: { color: "rgb(200, 200, 200)", borderColor: "rgb(90, 90, 90)" },
		Approved: { color: "rgb(170, 220, 170)", borderColor: "rgb(80, 120, 80)" },
		Declined: { color: "rgb(230, 150, 150)", borderColor: "rgb(140, 80, 80)" },
	};
	return <Chip size="small" label={status} variant="outlined" sx={styles[status]} />;
}

function Info({ label, value }: { label: string; value: string }) {
	return (
		<Box>
			<Typography sx={{ color: "rgb(140, 140, 140)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 1 }}>
				{label}
			</Typography>
			<Typography sx={{ color: "rgb(230, 230, 230)", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{value}</Typography>
		</Box>
	);
}

export function OrderDialog({ order, onClose }: { order: Order; onClose: () => void }) {
	return (
		<Dialog open onClose={onClose} fullWidth maxWidth="md" slotProps={{ paper: { sx: dialogPaperSx } }}>
			<DialogTitle sx={{ display: "flex", alignItems: "center", gap: 2 }}>
				Order #{order.id}
				<StatusChip status={order.status} />
			</DialogTitle>

			<DialogContent sx={{ display: "flex", flexDirection: "column", gap: 3, pt: "8px !important" }}>
				<Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
					<Info label="Customer" value={order.username} />
					<Info label="Email" value={order.email} />
					<Info label="Phone" value={order.phone} />
					<Info label="Date" value={new Date(order.createdAt).toLocaleString()} />
					<Box sx={{ gridColumn: { sm: "1 / -1" } }}>
						<Info label="Delivery address" value={order.address} />
					</Box>
				</Box>

				<Box>
					<Typography
						sx={{ color: "rgb(140, 140, 140)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 1, mb: 1 }}
					>
						Products
					</Typography>
					{order.items.map((item) => (
						<Box
							key={item.id}
							sx={{ display: "flex", alignItems: "center", gap: 2, py: 1.5, borderBottom: "1px solid rgb(40, 40, 40)" }}
						>
							<Avatar
								variant="rounded"
								src={`${API_URL}/products/${item.productId}/image`}
								sx={{ width: 56, height: 56, bgcolor: "rgb(15, 15, 15)", "& .MuiAvatar-img": { objectFit: "contain" } }}
							>
								<ImageNotSupportedIcon sx={{ color: "rgb(100, 100, 100)" }} />
							</Avatar>
							<Box sx={{ flex: 1, minWidth: 0 }}>
								<Typography sx={{ color: "rgb(230, 230, 230)", fontWeight: 600 }}>{item.productName}</Typography>
								<Typography sx={{ color: "rgb(140, 140, 140)", fontSize: "0.8rem" }}>
									{item.category} · ID {item.productId}
								</Typography>
							</Box>
							<Typography sx={{ color: "rgb(200, 200, 200)" }}>
								{item.quantity} × {item.unitPrice.toFixed(2)} €
							</Typography>
							<Typography sx={{ minWidth: 90, textAlign: "right", color: "rgb(230, 230, 230)", fontWeight: 600 }}>
								{(item.quantity * item.unitPrice).toFixed(2)} €
							</Typography>
						</Box>
					))}
					<Typography sx={{ color: "rgb(240, 240, 240)", fontSize: "1.2rem", fontWeight: 600, textAlign: "right", mt: 2 }}>
						Total: {order.total.toFixed(2)} €
					</Typography>
				</Box>
			</DialogContent>

			<DialogActions sx={{ px: 3, pb: 2 }}>
				<Button variant="outlined" sx={outlinedButtonSx} onClick={onClose}>
					Close
				</Button>
			</DialogActions>
		</Dialog>
	);
}
