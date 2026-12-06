import { useEffect, useState } from "react";
import {
	Alert,
	Avatar,
	Box,
	Button,
	Chip,
	Dialog,
	DialogActions,
	DialogContent,
	DialogContentText,
	DialogTitle,
	FormControlLabel,
	IconButton,
	InputAdornment,
	Snackbar,
	Switch,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TablePagination,
	TableRow,
	TextField,
	Tooltip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import RestoreFromTrashIcon from "@mui/icons-material/RestoreFromTrash";
import SearchIcon from "@mui/icons-material/Search";
import ImageNotSupportedIcon from "@mui/icons-material/ImageNotSupported";
import { API_URL } from "../config";
import type { Product } from "../utils/product";
import { adminApi, errorMessage, type Category } from "../api/adminApi";
import { ProductDialog } from "../components/admin/productDialog";
import { adminFieldSx, dialogPaperSx, outlinedButtonSx, primaryButtonSx, switchSx, tableSx } from "../components/admin/adminStyles";
import { LoaderCenterContainer, OutletMainMessage, SidebarHeading, StyledProgress } from "../components/styled/StyledComponents";

const PAGE_SIZE = 10;

type Toast = { message: string; severity: "success" | "warning" | "error" };

function AdminPage() {
	const [products, setProducts] = useState<Product[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [categories, setCategories] = useState<Category[]>([]);

	const [search, setSearch] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const [showDeleted, setShowDeleted] = useState(false);
	const [page, setPage] = useState(0);
	const [reloadKey, setReloadKey] = useState(0);

	const [dialog, setDialog] = useState<{ product: Product | null } | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);
	const [toast, setToast] = useState<Toast | null>(null);

	const refresh = () => setReloadKey((k) => k + 1);

	useEffect(() => {
		adminApi
			.listCategories()
			.then(setCategories)
			.catch((err) => setToast({ message: `Could not load categories: ${errorMessage(err)}`, severity: "error" }));
	}, []);

	// wait a moment after typing before searching
	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(search.trim());
			setPage(0);
		}, 350);
		return () => clearTimeout(timer);
	}, [search]);

	useEffect(() => {
		const controller = new AbortController();

		const load = async () => {
			setIsLoading(true);
			setError(null);
			try {
				setProducts(await adminApi.listProducts(debouncedSearch, controller.signal));
			} catch (err) {
				if (err instanceof DOMException && err.name === "AbortError") return;
				setError(errorMessage(err));
			} finally {
				if (!controller.signal.aborted) setIsLoading(false);
			}
		};

		load();
		return () => controller.abort();
	}, [debouncedSearch, reloadKey]);

	const handleRestore = async (product: Product) => {
		try {
			await adminApi.restoreProduct(product.id);
			setToast({ message: `"${product.name}" was restored.`, severity: "success" });
			refresh();
		} catch (err) {
			setToast({ message: errorMessage(err), severity: "error" });
		}
	};

	const handleDelete = async () => {
		if (!deleteTarget) return;
		setIsDeleting(true);
		try {
			await adminApi.deleteProduct(deleteTarget.id);
			setToast({ message: `"${deleteTarget.name}" was deleted.`, severity: "success" });
			refresh();
		} catch (err) {
			setToast({ message: errorMessage(err), severity: "error" });
		} finally {
			setIsDeleting(false);
			setDeleteTarget(null);
		}
	};

	const visible = showDeleted ? products : products.filter((p) => !p.isDeleted);
	const lastPage = Math.max(0, Math.ceil(visible.length / PAGE_SIZE) - 1);
	const safePage = Math.min(page, lastPage);
	const rows = visible.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

	return (
		<Box sx={{ p: 3 }}>
			<SidebarHeading>Product management</SidebarHeading>

			<Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center", my: 3 }}>
				<TextField
					size="small"
					placeholder="Search by name or brand, or #ID"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					sx={{ ...adminFieldSx, minWidth: 320 }}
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
				<FormControlLabel
					label="Show deleted"
					sx={{ color: "rgb(200, 200, 200)" }}
					control={<Switch checked={showDeleted} onChange={(e) => setShowDeleted(e.target.checked)} sx={switchSx} />}
				/>
				<Box sx={{ flexGrow: 1 }} />
				<Button variant="contained" startIcon={<AddIcon />} sx={primaryButtonSx} onClick={() => setDialog({ product: null })}>
					New product
				</Button>
			</Box>

			{isLoading ? (
				<LoaderCenterContainer>
					<StyledProgress size={60} thickness={5} enableTrackSlot />
				</LoaderCenterContainer>
			) : error ? (
				<Alert severity="error">{error}</Alert>
			) : visible.length === 0 ? (
				<OutletMainMessage textColor="rgb(200, 200, 200)">No products found</OutletMainMessage>
			) : (
				<>
					<TableContainer sx={tableSx}>
						<Table size="small">
							<TableHead>
								<TableRow>
									<TableCell />
									<TableCell>ID</TableCell>
									<TableCell>Name</TableCell>
									<TableCell>Brand</TableCell>
									<TableCell>Category</TableCell>
									<TableCell align="right">Price</TableCell>
									<TableCell>Status</TableCell>
									<TableCell align="right">Actions</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{rows.map((p) => (
									<TableRow key={p.id} hover sx={{ opacity: p.isDeleted ? 0.55 : 1 }}>
										<TableCell width={64}>
											<Avatar
												variant="rounded"
												src={`${API_URL}/products/${p.id}/image?v=${reloadKey}`}
												sx={{ width: 48, height: 48, bgcolor: "rgb(30, 30, 30)" }}
											>
												<ImageNotSupportedIcon sx={{ color: "rgb(100, 100, 100)" }} />
											</Avatar>
										</TableCell>
										<TableCell>{p.id}</TableCell>
										<TableCell sx={{ fontWeight: 600 }}>{p.name}</TableCell>
										<TableCell>{p.brand}</TableCell>
										<TableCell>{p.category}</TableCell>
										<TableCell align="right">{p.price.toFixed(2)} €</TableCell>
										<TableCell>
											{p.isDeleted ? (
												<Chip size="small" label="Deleted" color="error" variant="outlined" />
											) : p.isActive ? (
												<Chip
													size="small"
													label="Active"
													variant="outlined"
													sx={{ color: "rgb(170, 220, 170)", borderColor: "rgb(80, 120, 80)" }}
												/>
											) : (
												<Chip
													size="small"
													label="Inactive"
													variant="outlined"
													sx={{ color: "rgb(200, 200, 200)" }}
												/>
											)}
										</TableCell>
										<TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
											<Tooltip title="Edit">
												<IconButton onClick={() => setDialog({ product: p })} sx={{ color: "rgb(200, 200, 200)" }}>
													<EditIcon />
												</IconButton>
											</Tooltip>
											{p.isDeleted ? (
												<Tooltip title="Restore">
													<IconButton onClick={() => handleRestore(p)} sx={{ color: "rgb(170, 220, 170)" }}>
														<RestoreFromTrashIcon />
													</IconButton>
												</Tooltip>
											) : (
												<Tooltip title="Delete">
													<IconButton onClick={() => setDeleteTarget(p)} sx={{ color: "rgb(230, 150, 150)" }}>
														<DeleteIcon />
													</IconButton>
												</Tooltip>
											)}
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

			{dialog && categories.length > 0 && (
				<ProductDialog
					key={dialog.product?.id ?? "new"}
					product={dialog.product}
					categories={categories}
					onClose={() => {
						setDialog(null);
						refresh();
					}}
					onSaved={(message, severity = "success") => {
						setToast({ message, severity });
						setDialog(null);
						refresh();
					}}
				/>
			)}

			<Dialog
				open={deleteTarget !== null}
				onClose={() => !isDeleting && setDeleteTarget(null)}
				slotProps={{ paper: { sx: dialogPaperSx } }}
			>
				<DialogTitle>Delete product?</DialogTitle>
				<DialogContent>
					<DialogContentText sx={{ color: "rgb(180, 180, 180)" }}>
						"{deleteTarget?.name}" will be hidden from the shop. You can restore it later from this page.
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
					autoHideDuration={6000}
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

export default AdminPage;
