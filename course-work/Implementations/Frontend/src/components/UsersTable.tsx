import {
    Alert, Box, Button, MenuItem, Switch, TablePagination, TableRow, TableSortLabel, TextField,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { formatDateTime } from "../services/bookings_services";
import { type User, type UserInput } from "../services/users_service";
import { GhTable, GhTableBody, GhTableCell, GhTableHead, GhTableRow } from "../styled_elements/dashboard";

interface UsersTableProps {
    users: User[];
    currentUserId: number | null;
    onSave: (id: number | null, input: UserInput) => Promise<void>;
    onDelete: (user: User) => void;
    onResetPassword: (user: User) => void;
}

type SortKey = "username" | "email" | "fullName" | "role" | "isActive" | "createdAt";
type Order = "asc" | "desc";

const columns: { key: SortKey; label: string }[] = [
    { key: "username", label: "Username" },
    { key: "email", label: "Email" },
    { key: "fullName", label: "Full name" },
    { key: "role", label: "Role" },
    { key: "isActive", label: "Active" },
    { key: "createdAt", label: "Created" },
];

const ROLES = ["Student", "Staff", "Admin"];

function compare(a: User, b: User, key: SortKey): number {
    const x = a[key];
    const y = b[key];
    if (typeof x === "string" && typeof y === "string") return x.localeCompare(y, undefined, { sensitivity: "base" });
    return Number(x) - Number(y);
}

type Draft = { username: string; email: string; fullName: string; role: string; isActive: boolean; password: string };
type Errors = Partial<Record<"username" | "email" | "fullName" | "password", string>>;

const toDraft = (u: User | null): Draft =>
    u
        ? { username: u.username, email: u.email, fullName: u.fullName, role: u.role, isActive: u.isActive, password: "" }
        : { username: "", email: "", fullName: "", role: "Student", isActive: true, password: "" };

function validate(d: Draft, isNew: boolean): Errors {
    const e: Errors = {};
    if (d.username.trim().length < 3) e.username = "3 to 50 characters";
    if (!d.email.trim()) e.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = "Not a valid email";
    if (!d.fullName.trim()) e.fullName = "Required";
    if (isNew && (d.password.length < 6 || d.password.length > 100)) e.password = "6 to 100 characters";
    return e;
}

const inputSx = {
    minWidth: 80,
    backgroundColor: "#fff",
    borderRadius: 1,
    px: 1,
    "& .MuiInputBase-root": { color: "#111" },
    "& .MuiInputBase-input": { color: "#111" },
    "& .MuiSelect-select": { color: "#111" },
    "& .MuiSvgIcon-root": { color: "#555" },
    "& .MuiInputBase-input::placeholder": { color: "#777", opacity: 1 },
    "& .MuiFormHelperText-root": { color: "#d32f2f" },
};

interface EditRowProps {
    user: User | null; // null = new user
    onSave: (id: number | null, input: UserInput) => Promise<void>;
    onCancel: () => void;
}

function UserEditRow({ user, onSave, onCancel }: EditRowProps) {
    const isNew = user === null;
    const [draft, setDraft] = useState<Draft>(toDraft(user));
    const [errors, setErrors] = useState<Errors>({});
    const [serverError, setServerError] = useState("");
    const [saving, setSaving] = useState(false);

    const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

    async function save() {
        const found = validate(draft, isNew);
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        try {
            setSaving(true);
            setServerError("");
            await onSave(user?.id ?? null, {
                username: draft.username.trim(),
                email: draft.email.trim().toLowerCase(),
                fullName: draft.fullName.trim(),
                role: draft.role,
                isActive: draft.isActive,
                password: isNew ? draft.password : undefined,
            });
            onCancel();
        } catch (e) {
            setServerError(e instanceof Error ? e.message : "Something went wrong.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <>
            <GhTableRow>
                <GhTableCell>
                    <TextField size="small" variant="standard" placeholder="Username" sx={inputSx}
                        value={draft.username} onChange={(e) => set("username", e.target.value)}
                        error={!!errors.username} helperText={errors.username}
                        slotProps={{ htmlInput: { maxLength: 50 } }} />
                </GhTableCell>
                <GhTableCell>
                    <TextField size="small" variant="standard" placeholder="Email" sx={inputSx}
                        value={draft.email} onChange={(e) => set("email", e.target.value)}
                        error={!!errors.email} helperText={errors.email}
                        slotProps={{ htmlInput: { maxLength: 150 } }} />
                </GhTableCell>
                <GhTableCell>
                    <TextField size="small" variant="standard" placeholder="Full name" sx={inputSx}
                        value={draft.fullName} onChange={(e) => set("fullName", e.target.value)}
                        error={!!errors.fullName} helperText={errors.fullName}
                        slotProps={{ htmlInput: { maxLength: 100 } }} />
                </GhTableCell>
                <GhTableCell>
                    <TextField select size="small" variant="standard" sx={inputSx}
                        value={draft.role} onChange={(e) => set("role", e.target.value)}>
                        {ROLES.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                    </TextField>
                </GhTableCell>
                <GhTableCell>
                    <Switch size="small" checked={draft.isActive} onChange={(e) => set("isActive", e.target.checked)} />
                </GhTableCell>
                <GhTableCell>
                    {isNew && (
                        <TextField size="small" variant="standard" placeholder="Password" type="password" sx={inputSx}
                            value={draft.password} onChange={(e) => set("password", e.target.value)}
                            error={!!errors.password} helperText={errors.password}
                            slotProps={{ htmlInput: { maxLength: 100 } }} />
                    )}
                </GhTableCell>
                <GhTableCell>
                    <Button size="small" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
                    <Button size="small" color="inherit" onClick={onCancel} disabled={saving}>Cancel</Button>
                </GhTableCell>
            </GhTableRow>
            {serverError && (
                <GhTableRow>
                    <GhTableCell colSpan={7}><Alert severity="error">{serverError}</Alert></GhTableCell>
                </GhTableRow>
            )}
        </>
    );
}

function UsersTable({ users, currentUserId, onSave, onDelete, onResetPassword }: UsersTableProps) {
    const [sortKey, setSortKey] = useState<SortKey>("username");
    const [order, setOrder] = useState<Order>("asc");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [editingId, setEditingId] = useState<number | "new" | null>(null);

    useEffect(() => setPage(0), [users]);

    function handleSort(key: SortKey) {
        if (key === sortKey) setOrder(order === "asc" ? "desc" : "asc");
        else { setSortKey(key); setOrder("asc"); }
        setPage(0);
    }

    const visible = useMemo(() => {
        const sorted = [...users].sort((a, b) => {
            const r = compare(a, b, sortKey);
            return order === "asc" ? r : -r;
        });
        return sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    }, [users, sortKey, order, page, rowsPerPage]);

    return (
        <Box>
            <Button variant="contained" sx={{ mb: 2 }} disabled={editingId !== null}
                onClick={() => setEditingId("new")}>
                Add user
            </Button>

            <GhTable>
                <GhTableHead>
                    <TableRow>
                        {columns.map((col) => (
                            <GhTableCell key={col.key}>
                                <TableSortLabel
                                    active={sortKey === col.key}
                                    direction={sortKey === col.key ? order : "asc"}
                                    onClick={() => handleSort(col.key)}
                                    sx={{ color: "inherit", "&.Mui-active": { color: "inherit" } }}
                                >
                                    {col.label}
                                </TableSortLabel>
                            </GhTableCell>
                        ))}
                        <GhTableCell>Actions</GhTableCell>
                    </TableRow>
                </GhTableHead>
                <GhTableBody>
                    {editingId === "new" && <UserEditRow user={null} onSave={onSave} onCancel={() => setEditingId(null)} />}

                    {visible.map((u) =>
                        editingId === u.id ? (
                            <UserEditRow key={u.id} user={u} onSave={onSave} onCancel={() => setEditingId(null)} />
                        ) : (
                            <GhTableRow key={u.id}>
                                <GhTableCell>{u.username}</GhTableCell>
                                <GhTableCell>{u.email}</GhTableCell>
                                <GhTableCell>{u.fullName}</GhTableCell>
                                <GhTableCell>{u.role}</GhTableCell>
                                <GhTableCell>{u.isActive ? "Yes" : "No"}</GhTableCell>
                                <GhTableCell>{formatDateTime(u.createdAt)}</GhTableCell>
                                <GhTableCell>
                                    <Button size="small" disabled={editingId !== null}
                                        onClick={() => setEditingId(u.id)}>Edit</Button>
                                    <Button size="small" color="inherit" disabled={editingId !== null}
                                        onClick={() => onResetPassword(u)}>Password</Button>
                                    <Button size="small" color="error"
                                        disabled={editingId !== null || u.id === currentUserId}
                                        onClick={() => onDelete(u)}>Delete</Button>
                                </GhTableCell>
                            </GhTableRow>
                        )
                    )}
                </GhTableBody>
            </GhTable>

            <TablePagination
                component="div"
                count={users.length}
                page={page}
                onPageChange={(_, p) => setPage(p)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                rowsPerPageOptions={[5, 10, 25]}
                sx={{ color: "inherit" }}
            />
        </Box>
    );
}

export default UsersTable;