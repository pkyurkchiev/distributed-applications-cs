import { useState, type ChangeEvent } from "react";
import {
	Alert,
	Box,
	Button,
	Checkbox,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	FormControlLabel,
	IconButton,
	MenuItem,
	TextField,
	Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import { API_URL } from "../../config";
import type { Product } from "../../utils/product";
import { adminApi, errorMessage, type Category } from "../../api/adminApi";
import { toJpegBlob } from "../../utils/image";
import { adminFieldSx, dialogPaperSx, outlinedButtonSx, primaryButtonSx, selectMenuProps } from "./adminStyles";

interface SpecRow {
	key: string;
	value: string;
}

interface ProductDialogProps {
	product: Product | null;
	categories: Category[];
	onClose: () => void;
	onSaved: (message: string, severity?: "success" | "warning") => void;
}

export function ProductDialog({ product, categories, onClose, onSaved }: ProductDialogProps) {
	const isEdit = product !== null;

	const [name, setName] = useState(product?.name ?? "");
	const [brand, setBrand] = useState(product?.brand ?? "");
	const [categoryId, setCategoryId] = useState<number | "">(categories.find((c) => c.name === product?.category)?.id ?? "");
	const [price, setPrice] = useState(product ? String(product.price) : "");
	const [description, setDescription] = useState(product?.description ?? "");
	const [specs, setSpecs] = useState<SpecRow[]>(() =>
		Object.entries(product?.specifications ?? {}).map(([key, value]) => ({ key, value })),
	);

	const [pendingFile, setPendingFile] = useState<File | null>(null); // create mode
	const [generateAfter, setGenerateAfter] = useState(false); // create mode
	const [imageVersion, setImageVersion] = useState(() => Date.now()); // edit mode: bypass the browser cache
	const [imageMissing, setImageMissing] = useState(false);
	const [imageBusy, setImageBusy] = useState<"generate" | "upload" | null>(null);

	const [error, setError] = useState<string | null>(null);
	const [isSaving, setIsSaving] = useState(false);

	const updateSpec = (index: number, patch: Partial<SpecRow>) =>
		setSpecs(specs.map((row, i) => (i === index ? { ...row, ...patch } : row)));

	const specsRecord = (): Record<string, string> => {
		const entries = specs.map((s): [string, string] => [s.key.trim(), s.value.trim()]).filter(([key, value]) => key && value);
		return Object.fromEntries(entries);
	};

	const validate = (): string | null => {
		if (!name.trim() || !brand.trim()) return "Name and brand are required.";
		if (categoryId === "") return "Choose a category.";
		const p = Number(price);
		if (!Number.isFinite(p) || p < 0.01 || p > 25000) return "Price must be between 0.01 and 25000.";
		if (isEdit && !description.trim()) return "The description can't be empty when editing.";
		return null;
	};

	const handleSave = async () => {
		const problem = validate();
		if (problem) {
			setError(problem);
			return;
		}

		setIsSaving(true);
		setError(null);

		const body = {
			name: name.trim(),
			brand: brand.trim(),
			categoryId: Number(categoryId),
			description: description.trim(),
			price: Number(price),
			specifications: specsRecord(),
		};

		try {
			if (product) {
				await adminApi.updateProduct(product.id, body);
				onSaved("Product saved.");
				return;
			}

			const created = await adminApi.createProduct(body);
			try {
				if (pendingFile) await adminApi.uploadImage(created.id, await toJpegBlob(pendingFile));
				else if (generateAfter) await adminApi.generateImage(created.id);
				onSaved("Product created.");
			} catch (imageError) {
				onSaved(`Product created, but the image failed: ${errorMessage(imageError)}`, "warning");
			}
		} catch (err) {
			setError(errorMessage(err));
		} finally {
			setIsSaving(false);
		}
	};

	const handleGenerate = async () => {
		if (!product) return;
		setImageBusy("generate");
		setError(null);
		try {
			await adminApi.generateImage(product.id);
			setImageVersion(Date.now());
		} catch (err) {
			setError(errorMessage(err));
		} finally {
			setImageBusy(null);
		}
	};

	const handleUpload = async (file: File) => {
		if (!product) return;
		setImageBusy("upload");
		setError(null);
		try {
			await adminApi.uploadImage(product.id, await toJpegBlob(file));
			setImageVersion(Date.now());
		} catch (err) {
			setError(errorMessage(err));
		} finally {
			setImageBusy(null);
		}
	};

	const onFilePicked = (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		if (product) void handleUpload(file);
		else setPendingFile(file);
	};

	return (
		<Dialog open onClose={isSaving ? undefined : onClose} fullWidth maxWidth="md" slotProps={{ paper: { sx: dialogPaperSx } }}>
			<DialogTitle>{product ? `Edit product #${product.id}` : "New product"}</DialogTitle>

			<DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: "8px !important" }}>
				{error && <Alert severity="error">{error}</Alert>}

				<Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
					<TextField
						label="Name"
						value={name}
						onChange={(e) => setName(e.target.value)}
						required
						fullWidth
						sx={adminFieldSx}
						slotProps={{ htmlInput: { maxLength: 64 } }}
					/>
					<TextField
						label="Brand"
						value={brand}
						onChange={(e) => setBrand(e.target.value)}
						required
						fullWidth
						sx={adminFieldSx}
						slotProps={{ htmlInput: { maxLength: 64 } }}
					/>
					<TextField
						select
						label="Category"
						value={categoryId}
						onChange={(e) => setCategoryId(Number(e.target.value))}
						required
						fullWidth
						sx={adminFieldSx}
						slotProps={{ select: { MenuProps: selectMenuProps } }}
					>
						{categories.map((c) => (
							<MenuItem key={c.id} value={c.id}>
								{c.name}
							</MenuItem>
						))}
					</TextField>
					<TextField
						label="Price (€)"
						type="number"
						value={price}
						onChange={(e) => setPrice(e.target.value)}
						required
						fullWidth
						sx={adminFieldSx}
						slotProps={{ htmlInput: { min: 0.01, max: 25000, step: 0.01 } }}
					/>
				</Box>

				<TextField
					label="Description"
					value={description}
					onChange={(e) => setDescription(e.target.value)}
					multiline
					minRows={3}
					fullWidth
					sx={adminFieldSx}
					helperText={
						isEdit ? `${description.length}/2048` : "Leave empty to generate it with AI from the category and specifications."
					}
					slotProps={{ htmlInput: { maxLength: 2048 } }}
				/>

				<Box>
					<Typography
						sx={{ color: "rgb(150, 150, 150)", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: 1, mb: 1 }}
					>
						Specifications
					</Typography>
					{specs.map((row, i) => (
						<Box key={i} sx={{ display: "flex", gap: 1, mb: 1 }}>
							<TextField
								size="small"
								label="Name"
								value={row.key}
								onChange={(e) => updateSpec(i, { key: e.target.value })}
								sx={{ ...adminFieldSx, flex: 1 }}
							/>
							<TextField
								size="small"
								label="Value"
								value={row.value}
								onChange={(e) => updateSpec(i, { value: e.target.value })}
								sx={{ ...adminFieldSx, flex: 1 }}
							/>
							<IconButton
								aria-label="Remove"
								onClick={() => setSpecs(specs.filter((_, j) => j !== i))}
								sx={{ color: "rgb(170, 170, 170)" }}
							>
								<CloseIcon />
							</IconButton>
						</Box>
					))}
					<Button
						size="small"
						variant="outlined"
						startIcon={<AddIcon />}
						sx={outlinedButtonSx}
						onClick={() => setSpecs([...specs, { key: "", value: "" }])}
					>
						Add specification
					</Button>
				</Box>

				<Box>
					<Typography
						sx={{ color: "rgb(150, 150, 150)", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: 1, mb: 1 }}
					>
						Image
					</Typography>

					{product ? (
						<Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
							<Box
								sx={{
									width: 140,
									height: 140,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									backgroundColor: "rgb(15, 15, 15)",
									border: "1px solid rgb(50, 50, 50)",
									borderRadius: "8px",
									overflow: "hidden",
								}}
							>
								<Box
									component="img"
									src={`${API_URL}/products/${product.id}/image?v=${imageVersion}`}
									alt=""
									onError={() => setImageMissing(true)}
									onLoad={() => setImageMissing(false)}
									sx={{ width: "100%", height: "100%", objectFit: "contain", display: imageMissing ? "none" : "block" }}
								/>
								{imageMissing && (
									<Typography sx={{ color: "rgb(120, 120, 120)", fontSize: "0.85rem" }}>No image yet</Typography>
								)}
							</Box>

							<Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
								<Button variant="outlined" sx={outlinedButtonSx} onClick={handleGenerate} disabled={imageBusy !== null}>
									{imageBusy === "generate" ? "Generating (about 10 s)..." : "Generate new AI image"}
								</Button>
								<Button component="label" variant="outlined" sx={outlinedButtonSx} disabled={imageBusy !== null}>
									{imageBusy === "upload" ? "Uploading..." : "Upload from computer"}
									<input hidden type="file" accept="image/*" onChange={onFilePicked} />
								</Button>
							</Box>
						</Box>
					) : (
						<Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, alignItems: "flex-start" }}>
							<Button component="label" variant="outlined" sx={outlinedButtonSx}>
								{pendingFile ? `Image: ${pendingFile.name}` : "Choose image from computer"}
								<input hidden type="file" accept="image/*" onChange={onFilePicked} />
							</Button>
							{pendingFile && (
								<Button
									size="small"
									onClick={() => setPendingFile(null)}
									sx={{ color: "rgb(170, 170, 170)", textTransform: "none" }}
								>
									Remove file
								</Button>
							)}
							<FormControlLabel
								label="Generate an AI image after creating"
								control={
									<Checkbox
										checked={generateAfter && !pendingFile}
										disabled={pendingFile !== null}
										onChange={(e) => setGenerateAfter(e.target.checked)}
										sx={{ color: "rgb(150, 150, 150)", "&.Mui-checked": { color: "rgb(200, 200, 200)" } }}
									/>
								}
							/>
						</Box>
					)}
				</Box>
			</DialogContent>

			<DialogActions sx={{ px: 3, pb: 2 }}>
				<Button variant="outlined" sx={outlinedButtonSx} onClick={onClose} disabled={isSaving}>
					Close
				</Button>
				<Button variant="contained" sx={primaryButtonSx} onClick={handleSave} disabled={isSaving || imageBusy !== null}>
					{isSaving ? <CircularProgress size={20} sx={{ color: "inherit" }} /> : isEdit ? "Save changes" : "Create product"}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
