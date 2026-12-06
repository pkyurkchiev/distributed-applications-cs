import {
    Alert, Box, Button, MenuItem, Switch, TablePagination, TableRow,
    TableSortLabel, TextField,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { type Room, type RoomInput } from "../services/rooms_service";
import { GhTable, GhTableBody, GhTableCell, GhTableHead, GhTableRow } from "../styled_elements/dashboard";

interface RoomsTableProps {
    rooms: Room[];
    enableControls?: boolean;
    onSave?: (id: number | null, input: RoomInput) => Promise<void>;
    onDelete?: (room: Room) => void;
}

type SortKey = "name" | "capacity" | "roomType" | "isActive" | "requiresApproval";
type Order = "asc" | "desc";



const columns: { key: SortKey; label: string }[] = [
    { key: "name", label: "Room" },
    { key: "capacity", label: "Capacity" },
    { key: "roomType", label: "Room Type" },
    { key: "isActive", label: "Is Active" },
    { key: "requiresApproval", label: "Requires Approval" },
];

const ROOM_TYPES = [
    { value: "LectureHall", label: "Lecture Hall" },
    { value: "ComputerRoom", label: "Computer Room" },
    { value: "Lab", label: "Lab" },
    { value: "SeminarRoom", label: "Seminar Room" },
];
const typeLabel = (v: string) => ROOM_TYPES.find((t) => t.value === v)?.label ?? v;

function compare(a: Room, b: Room, key: SortKey): number {
    const x = a[key];
    const y = b[key];
    if (typeof x === "string" && typeof y === "string") {
        return x.localeCompare(y, undefined, { numeric: true });
    }
    return Number(x) - Number(y);
}

type Draft = {
    name: string; roomType: string; capacity: string; areaSqm: string; notes: string;
    requiresApproval: boolean; isActive: boolean;
};
type Errors = Partial<Record<"name" | "capacity" | "areaSqm" | "notes", string>>;

function toDraft(room: Room | null): Draft {
    return room
        ? {
            name: room.name,
            roomType: room.roomType,
            capacity: String(room.capacity),
            areaSqm: room.areaSqm != null ? String(room.areaSqm) : "",
            notes: room.notes ?? "",
            requiresApproval: room.requiresApproval,
            isActive: room.isActive,
        }
        : {
            name: "", roomType: "LectureHall", capacity: "", areaSqm: "", notes: "",
            requiresApproval: false, isActive: true,
        };
}

function validate(d: Draft): Errors {
    const e: Errors = {};
    if (!d.name.trim()) e.name = "Required";
    else if (d.name.length > 50) e.name = "Max 50 characters";

    if (!/^\d+$/.test(d.capacity) || Number(d.capacity) < 1) e.capacity = "Whole number, at least 1";

    if (d.areaSqm !== "") {
        if (!/^\d+(\.\d{1,2})?$/.test(d.areaSqm) || Number(d.areaSqm) > 9999.99)
            e.areaSqm = "0 to 9999.99";
    }
    if (d.notes.length > 500) e.notes = "Max 500 characters";
    return e;
}

interface EditRowProps {
    room: Room | null;
    onSave: (id: number | null, input: RoomInput) => Promise<void>;
    onCancel: () => void;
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

function RoomEditRow({ room, onSave, onCancel }: EditRowProps) {
    const [draft, setDraft] = useState<Draft>(toDraft(room));
    const [errors, setErrors] = useState<Errors>({});
    const [serverError, setServerError] = useState("");
    const [saving, setSaving] = useState(false);

    const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
        setDraft((d) => ({ ...d, [key]: value }));

    async function save() {
        const found = validate(draft);
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        try {
            setSaving(true);
            setServerError("");
            await onSave(room?.id ?? null, {
                name: draft.name.trim(),
                roomType: draft.roomType,
                capacity: Number(draft.capacity),
                requiresApproval: draft.requiresApproval,
                isActive: draft.isActive,
                notes: draft.notes.trim() || null,
                areaSqm: draft.areaSqm === "" ? null : Number(draft.areaSqm),
            });
            onCancel(); // closes the row after a successful save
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
                    <TextField
                        size="small" variant="standard" placeholder="Name" sx={inputSx}
                        value={draft.name} onChange={(e) => set("name", e.target.value)}
                        error={!!errors.name} helperText={errors.name}
                        slotProps={{ htmlInput: { maxLength: 50 } }}
                    />
                </GhTableCell>
                <GhTableCell>
                    <TextField
                        size="small" variant="standard" placeholder="Capacity" sx={inputSx}
                        value={draft.capacity}
                        onChange={(e) => set("capacity", e.target.value.replace(/\D/g, "").slice(0, 5))}
                        error={!!errors.capacity} helperText={errors.capacity}
                        slotProps={{ htmlInput: { inputMode: "numeric" } }}
                    />
                </GhTableCell>
                <GhTableCell>
                    <TextField
                        select size="small" variant="standard" sx={inputSx}
                        value={draft.roomType} onChange={(e) => set("roomType", e.target.value)}
                    >
                        {ROOM_TYPES.map((t) => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
                    </TextField>
                </GhTableCell>
                <GhTableCell>
                    <Switch size="small" checked={draft.isActive}
                        onChange={(e) => set("isActive", e.target.checked)} />
                </GhTableCell>
                <GhTableCell>
                    <Switch size="small" checked={draft.requiresApproval}
                        onChange={(e) => set("requiresApproval", e.target.checked)} />
                </GhTableCell>
                <GhTableCell>
                    <TextField
                        size="small" variant="standard" placeholder="m²" sx={inputSx}
                        value={draft.areaSqm}
                        onChange={(e) => set("areaSqm", e.target.value.replace(/[^\d.]/g, "").slice(0, 7))}
                        error={!!errors.areaSqm} helperText={errors.areaSqm}
                        slotProps={{ htmlInput: { inputMode: "decimal" } }}
                    />
                </GhTableCell>
                <GhTableCell>
                    <TextField
                        size="small" variant="standard" placeholder="Notes" sx={inputSx} multiline
                        value={draft.notes} onChange={(e) => set("notes", e.target.value)}
                        error={!!errors.notes} helperText={errors.notes ?? `${draft.notes.length}/500`}
                        slotProps={{ htmlInput: { maxLength: 500 } }}
                    />
                </GhTableCell>
                <GhTableCell>
                    <Button size="small" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
                    <Button size="small" color="inherit" onClick={onCancel} disabled={saving}>Cancel</Button>
                </GhTableCell>
            </GhTableRow>
            {serverError && (
                <GhTableRow>
                    <GhTableCell colSpan={8}>
                        <Alert severity="error">{serverError}</Alert>
                    </GhTableCell>
                </GhTableRow>
            )}
        </>
    );
}

function RoomsTable({ rooms, enableControls = true, onSave, onDelete }: RoomsTableProps) {
    const admin = !!onSave;

    const [sortKey, setSortKey] = useState<SortKey>("name");
    const [order, setOrder] = useState<Order>("asc");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [editingId, setEditingId] = useState<number | "new" | null>(null);

    useEffect(() => setPage(0), [rooms]);

    function handleSort(key: SortKey) {
        if (key === sortKey) {
            setOrder(order === "asc" ? "desc" : "asc");
        } else {
            setSortKey(key);
            setOrder("asc");
        }
        setPage(0);
    }

    const visibleRooms = useMemo(() => {
        if (!enableControls) return rooms;
        const sorted = [...rooms].sort((a, b) => {
            const result = compare(a, b, sortKey);
            return order === "asc" ? result : -result;
        });
        return sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    }, [rooms, enableControls, sortKey, order, page, rowsPerPage]);

    return (
        <Box>
            {admin && (
                <Button
                    variant="contained" sx={{ mb: 2 }}
                    disabled={editingId !== null}
                    onClick={() => setEditingId("new")}
                >
                    Add room
                </Button>
            )}

            <GhTable>
                <GhTableHead>
                    <TableRow>
                        {columns.map((col) => (
                            <GhTableCell key={col.key}>
                                {enableControls ? (
                                    <TableSortLabel
                                        active={sortKey === col.key}
                                        direction={sortKey === col.key ? order : "asc"}
                                        onClick={() => handleSort(col.key)}
                                        sx={{ color: "inherit", "&.Mui-active": { color: "inherit" } }}
                                    >
                                        {col.label}
                                    </TableSortLabel>
                                ) : (
                                    col.label
                                )}
                            </GhTableCell>
                        ))}
                        <GhTableCell>Area (m²)</GhTableCell>
                        <GhTableCell>Notes</GhTableCell>
                        {admin && <GhTableCell>Actions</GhTableCell>}
                    </TableRow>
                </GhTableHead>
                <GhTableBody>
                    {admin && editingId === "new" && (
                        <RoomEditRow room={null} onSave={onSave!} onCancel={() => setEditingId(null)} />
                    )}

                    {visibleRooms.map((room) =>
                        admin && editingId === room.id ? (
                            <RoomEditRow
                                key={room.id}
                                room={room}
                                onSave={onSave!}
                                onCancel={() => setEditingId(null)}
                            />
                        ) : (
                            <GhTableRow key={room.id}>
                                <GhTableCell>{room.name}</GhTableCell>
                                <GhTableCell>{room.capacity}</GhTableCell>
                                <GhTableCell>{typeLabel(room.roomType)}</GhTableCell>
                                <GhTableCell>{room.isActive ? "Yes" : "No"}</GhTableCell>
                                <GhTableCell>{room.requiresApproval ? "Yes" : "No"}</GhTableCell>
                                <GhTableCell>{room.areaSqm ?? ""}</GhTableCell>
                                <GhTableCell>{room.notes}</GhTableCell>
                                {admin && (
                                    <GhTableCell>
                                        <Button size="small" disabled={editingId !== null}
                                            onClick={() => setEditingId(room.id)}>Edit</Button>
                                        <Button size="small" color="error" disabled={editingId !== null}
                                            onClick={() => onDelete?.(room)}>Delete</Button>
                                    </GhTableCell>
                                )}
                            </GhTableRow>
                        )
                    )}
                </GhTableBody>
            </GhTable>

            {enableControls && (
                <TablePagination
                    component="div"
                    count={rooms.length}
                    page={page}
                    onPageChange={(_, newPage) => setPage(newPage)}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={(e) => {
                        setRowsPerPage(parseInt(e.target.value, 10));
                        setPage(0);
                    }}
                    rowsPerPageOptions={[5, 10, 25]}
                    sx={{ color: "inherit" }}
                />
            )}
        </Box>
    );
}

export default RoomsTable;