import { useEffect, useState } from "react";
import {
	Alert,
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogContentText,
	DialogTitle,
	IconButton,
	InputAdornment,
	MenuItem,
	Snackbar,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TablePagination,
	TableRow,
	TextField,
	Tooltip,
	Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import DeleteIcon from "@mui/icons-material/Delete";
import { adminApi, errorMessage, type Order, type OrderStatus } from "../api/adminApi";
import { OrderDialog, StatusChip } from "../components/admin/OrderDialog";
import { adminFieldSx, dialogPaperSx, outlinedButtonSx, primaryButtonSx, selectMenuProps, tableSx } from "../components/admin/adminStyles";
import { LoaderCenterContainer, OutletMainMessage, SidebarHeading, StyledProgress } from "../components/styled/StyledComponents";

const PAGE_SIZE = 10;

type Toast = { message: string; severity: "success" | "error" };

function AdminOrdersPage() {
	const [orders, setOrders] = useState<Order[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");
	const [page, setPage] = useState(0);
	const [reloadKey, setReloadKey] = useState(0);

	const [viewing, setViewing] = useState<Order | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);
	const [toast, setToast] = useState<Toast | null>(null);

	useEffect(() => {
		const controller = new AbortController();

		const load = async () => {
			setIsLoading(true);
			setError(null);
			try {
				setOrders(await adminApi.listOrders(controller.signal));
			} catch (err) {
				if (err instanceof DOMException && err.name === "AbortError") return;
				setError(errorMessage(err));
			} finally {
				if (!controller.signal.aborted) setIsLoading(false);
			}
		};

		load();
		return () => controller.abort();
	}, [reloadKey]);

	const handleStatus = async (order: Order, status: OrderStatus) => {
		try {
			await adminApi.setOrderStatus(order.id, status);
			setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
			setToast({ message: `Order #${order.id} is now ${status.toLowerCase()}.`, severity: "success" });
		} catch (err) {
			setToast({ message: errorMessage(err), severity: "error" });
		}
	};

	const handleDelete = async () => {
		if (!deleteTarget) return;
		setIsDeleting(true);
		try {
			await adminApi.deleteOrder(deleteTarget.id);
			setOrders((prev) => prev.filter((o) => o.id !== deleteTarget.id));
			setToast({ message: `Order #${deleteTarget.id} was deleted.`, severity: "success" });
		} catch (err) {
			setToast({ message: errorMessage(err), severity: "error" });
		} finally {
			setIsDeleting(false);
			setDeleteTarget(null);
		}
	};

	const term = search.trim().toLowerCase().replace(/^#/, "");
	const visible = orders.filter(
		(o) =>
			(statusFilter === "All" || o.status === statusFilter) &&
			(!term ||
				String(o.id) === term ||
				o.username.toLowerCase().includes(term) ||
				o.email.toLowerCase().includes(term) ||
				o.phone.toLowerCase().includes(term)),
	);

	const lastPage = Math.max(0, Math.ceil(visible.length / PAGE_SIZE) - 1);
	const safePage = Math.min(page, lastPage);
	const rows = visible.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

	return (
		<Box sx={{ p: 3 }}>
			<SidebarHeading>Order management</SidebarHeading>

			<Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center", my: 3 }}>
				<TextField
					size="small"
					placeholder="Search by #order, customer, email or phone"
					value={search}
					onChange={(e) => {
						setSearch(e.target.value);
						setPage(0);
					}}
					sx={{ ...adminFieldSx, minWidth: 340 }}
					slotProps={{
						input: {
							startAdornment: (
								<InputAdornment position="start">
									<SearchIcon sx={{ color: "rgb(150, 150, 150)" }} />
								</InputAdornment>
							),
						},
					}}
				/>
				<TextField
					select
					size="small"
					label="Status"
					value={statusFilter}
					onChange={(e) => {
						setStatusFilter(e.target.value as "All" | OrderStatus);
						setPage(0);
					}}
					sx={{ ...adminFieldSx, minWidth: 160 }}
					slotProps={{ select: { MenuProps: selectMenuProps } }}
				>
					<MenuItem value="All">All</MenuItem>
					<MenuItem value="Pending">Pending</MenuItem>
					<MenuItem value="Approved">Approved</MenuItem>
					<MenuItem value="Declined">Declined</MenuItem>
				</TextField>
				<Box sx={{ flexGrow: 1 }} />
				<Button variant="outlined" startIcon={<RefreshIcon />} sx={outlinedButtonSx} onClick={() => setReloadKey((k) => k + 1)}>
					Refresh
				</Button>
			</Box>

			{isLoading ? (
				<LoaderCenterContainer>
					<StyledProgress size={60} thickness={5} enableTrackSlot />
				</LoaderCenterContainer>
			) : error ? (
				<Alert severity="error">{error}</Alert>
			) : visible.length === 0 ? (
				<OutletMainMessage textColor="rgb(200, 200, 200)">No orders found</OutletMainMessage>
			) : (
				<>
					<TableContainer sx={tableSx}>
						<Table size="small">
							<TableHead>
								<TableRow>
									<TableCell>Order</TableCell>
									<TableCell>Date</TableCell>
									<TableCell>Customer</TableCell>
									<TableCell>Phone</TableCell>
									<TableCell align="right">Pieces</TableCell>
									<TableCell align="right">Total</TableCell>
									<TableCell>Status</TableCell>
									<TableCell align="right">Actions</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{rows.map((o) => (
									<TableRow key={o.id} hover>
										<TableCell sx={{ fontWeight: 600 }}>#{o.id}</TableCell>
										<TableCell sx={{ whiteSpace: "nowrap" }}>{new Date(o.createdAt).toLocaleString()}</TableCell>
										<TableCell>
											{o.username}
											<Typography sx={{ color: "rgb(130, 130, 130)", fontSize: "0.8rem" }}>{o.email}</Typography>
										</TableCell>
										<TableCell sx={{ whiteSpace: "nowrap" }}>{o.phone}</TableCell>
										<TableCell align="right">{o.items.reduce((sum, i) => sum + i.quantity, 0)}</TableCell>
										<TableCell align="right">{o.total.toFixed(2)} €</TableCell>
										<TableCell>
											<StatusChip status={o.status} />
										</TableCell>
										<TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
											<Tooltip title="View details">
												<IconButton onClick={() => setViewing(o)} sx={{ color: "rgb(200, 200, 200)" }}>
													<VisibilityIcon />
												</IconButton>
											</Tooltip>
											{o.status !== "Approved" && (
												<Tooltip title="Approve">
													<IconButton
														onClick={() => handleStatus(o, "Approved")}
														sx={{ color: "rgb(170, 220, 170)" }}
													>
														<CheckCircleIcon />
													</IconButton>
												</Tooltip>
											)}
											{o.status !== "Declined" && (
												<Tooltip title="Decline">
													<IconButton
														onClick={() => handleStatus(o, "Declined")}
														sx={{ color: "rgb(230, 150, 150)" }}
													>
														<CancelIcon />
													</IconButton>
												</Tooltip>
											)}
											<Tooltip title="Delete">
												<IconButton onClick={() => setDeleteTarget(o)} sx={{ color: "rgb(200, 200, 200)" }}>
													<DeleteIcon />
												</IconButton>
											</Tooltip>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</TableContainer>

					<TablePagination
						component="div"
						count={visible.length}
						page={safePage}
						rowsPerPage={PAGE_SIZE}
						rowsPerPageOptions={[]}
						onPageChange={(_, newPage) => setPage(newPage)}
						sx={{
							color: "rgb(200, 200, 200)",
							"& .MuiIconButton-root": { color: "rgb(200, 200, 200)" },
							"& .MuiIconButton-root.Mui-disabled": { color: "rgb(80, 80, 80)" },
						}}
					/>
				</>
			)}

			{viewing && <OrderDialog order={viewing} onClose={() => setViewing(null)} />}

			<Dialog
				open={deleteTarget !== null}
				onClose={() => !isDeleting && setDeleteTarget(null)}
				slotProps={{ paper: { sx: dialogPaperSx } }}
			>
				<DialogTitle>Delete order?</DialogTitle>
				<DialogContent>
					<DialogContentText sx={{ color: "rgb(180, 180, 180)" }}>
						Order #{deleteTarget?.id} from {deleteTarget?.username} will be permanently deleted.
					</DialogContentText>
				</DialogContent>
				<DialogActions sx={{ px: 3, pb: 2 }}>
					<Button variant="outlined" sx={outlinedButtonSx} onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
						Cancel
					</Button>
					<Button
						variant="contained"
						onClick={handleDelete}
						disabled={isDeleting}
						sx={{
							...primaryButtonSx,
							backgroundColor: "rgb(200, 110, 110)",
							color: "white",
							"&:hover": { backgroundColor: "rgb(220, 130, 130)" },
						}}
					>
						{isDeleting ? "Deleting..." : "Delete"}
					</Button>
				</DialogActions>
			</Dialog>

			{toast && (
				<Snackbar
					open
					autoHideDuration={5000}
					onClose={() => setToast(null)}
					anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
				>
					<Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)}>
						{toast.message}
					</Alert>
				</Snackbar>
			)}
		</Box>
	);
}

export default AdminOrdersPage;
