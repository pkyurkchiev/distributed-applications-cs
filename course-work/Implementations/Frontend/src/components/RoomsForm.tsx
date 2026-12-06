import {
    Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle,
    FormControlLabel, MenuItem, Switch, TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { createRoom, updateRoom, type Room, type RoomInput } from "../services/rooms_service";

interface Props {
    open: boolean;
    room: Room | null; // null = create, otherwise edit
    onClose: () => void;
    onSaved: () => void;
}

const ROOM_TYPES = [
    { value: "LectureHall", label: "Lecture Hall" },
    { value: "ComputerRoom", label: "Computer Room" },
    { value: "Lab", label: "Lab" },
    { value: "SeminarRoom", label: "Seminar Room" },
];

const emptyForm = {
    name: "", roomType: "LectureHall", capacity: "", notes: "", areaSqm: "",
    requiresApproval: false, isActive: true,
};

type Errors = Partial<Record<"name" | "capacity" | "notes" | "areaSqm", string>>;

function validate(f: typeof emptyForm): Errors {
    const errors: Errors = {};
    if (!f.name.trim()) errors.name = "Name is required.";
    else if (f.name.length > 50) errors.name = "Name can be at most 50 characters.";

    if (!/^\d+$/.test(f.capacity) || Number(f.capacity) < 1)
        errors.capacity = "Capacity must be a whole number of at least 1.";

    if (f.notes.length > 500) errors.notes = "Notes can be at most 500 characters.";

    if (f.areaSqm !== "") {
        const n = Number(f.areaSqm);
        if (!/^\d+(\.\d{1,2})?$/.test(f.areaSqm) || n < 0 || n > 9999.99)
            errors.areaSqm = "Area must be between 0 and 9999.99 (max 2 decimals).";
    }
    return errors;
}

function RoomFormDialog({ open, room, onClose, onSaved }: Props) {
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState<Errors>({});
    const [serverError, setServerError] = useState("");
    const [saving, setSaving] = useState(false);

    // Reset the form every time the dialog opens
    useEffect(() => {
        if (!open) return;
        setErrors({});
        setServerError("");
        setForm(room ? {
            name: room.name,
            roomType: room.roomType,
            capacity: String(room.capacity),
            notes: room.notes ?? "",
            areaSqm: room.areaSqm != null ? String(room.areaSqm) : "",
            requiresApproval: room.requiresApproval,
            isActive: room.isActive,
        } : emptyForm);
    }, [open, room]);

    async function handleSave() {
        const found = validate(form);
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        const input: RoomInput = {
            name: form.name.trim(),
            roomType: form.roomType,
            capacity: Number(form.capacity),
            requiresApproval: form.requiresApproval,
            isActive: form.isActive,
            notes: form.notes.trim() || null,
            areaSqm: form.areaSqm === "" ? null : Number(form.areaSqm),
        };

        try {
            setSaving(true);
            setServerError("");
            if (room) await updateRoom(room.id, input);
            else await createRoom(input);
            onSaved();
            onClose();
        } catch (e) {
            setServerError(e instanceof Error ? e.message : "Something went wrong.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>{room ? "Edit room" : "Add room"}</DialogTitle>
            <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: "8px !important" }}>
                {serverError && <Alert severity="error">{serverError}</Alert>}

                <TextField
                    label="Name" required value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    error={!!errors.name} helperText={errors.name ?? `${form.name.length}/50`}
                    slotProps={{ htmlInput: { maxLength: 50 } }}
                />
                <TextField
                    select label="Room type" required value={form.roomType}
                    onChange={(e) => setForm({ ...form, roomType: e.target.value })}
                >
                    {ROOM_TYPES.map((t) => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
                </TextField>
                <TextField
                    label="Capacity" required value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: e.target.value.replace(/\D/g, "").slice(0, 5) })}
                    error={!!errors.capacity} helperText={errors.capacity}
                    slotProps={{ htmlInput: { inputMode: "numeric" } }}
                />
                <TextField
                    label="Area (m²)" value={form.areaSqm}
                    onChange={(e) => setForm({ ...form, areaSqm: e.target.value.replace(/[^\d.]/g, "").slice(0, 7) })}
                    error={!!errors.areaSqm} helperText={errors.areaSqm}
                    slotProps={{ htmlInput: { inputMode: "decimal" } }}
                />
                <TextField
                    label="Notes" multiline minRows={2} value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    error={!!errors.notes} helperText={errors.notes ?? `${form.notes.length}/500`}
                    slotProps={{ htmlInput: { maxLength: 500 } }}
                />
                <FormControlLabel
                    control={<Switch checked={form.requiresApproval}
                        onChange={(e) => setForm({ ...form, requiresApproval: e.target.checked })} />}
                    label="Requires approval"
                />
                <FormControlLabel
                    control={<Switch checked={form.isActive}
                        onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />}
                    label="Active"
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={saving}>Cancel</Button>
                <Button variant="contained" onClick={handleSave} disabled={saving}>
                    {saving ? "Saving..." : "Save"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default RoomFormDialog;