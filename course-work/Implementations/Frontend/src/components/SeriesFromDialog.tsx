import {
    Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { getRooms, type Room } from "../services/rooms_service";
import {
    createSeries, updateSeries, type Recurrence, type Series,
} from "../services/bookings_services";

interface Props {
    open: boolean;
    series: Series | null; // null = create, otherwise edit
    onClose: () => void;
    onSaved: () => void;
}

const RECURRENCES: { value: Recurrence; label: string }[] = [
    { value: "Once", label: "Once" },
    { value: "Daily", label: "Every day" },
    { value: "Weekly", label: "Every week" },
    { value: "Biweekly", label: "Every two weeks" },
];

const today = () => new Date().toLocaleDateString("en-CA");

const empty = {
    roomId: "", purpose: "", recurrence: "Once" as Recurrence,
    date: "", startTime: "", endTime: "", occurrences: "4",
};

function SeriesFormDialog({ open, series, onClose, onSaved }: Props) {
    const [form, setForm] = useState(empty);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [serverError, setServerError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;
        setErrors({});
        setServerError("");
        setForm(series ? {
            roomId: String(series.roomId),
            purpose: series.purpose,
            recurrence: series.recurPattern as Recurrence,
            date: series.startsOn,
            startTime: series.startTime.slice(0, 5),
            endTime: series.endTime.slice(0, 5),
            occurrences: String(series.occurrences),
        } : empty);
        getRooms({ isActive: true }).then(setRooms).catch(console.error);
    }, [open, series]);

    const set = (key: keyof typeof empty, value: string) => setForm((f) => ({ ...f, [key]: value }));
    const repeats = form.recurrence !== "Once";

    function validate() {
        const e: Record<string, string> = {};
        if (!form.roomId) e.roomId = "Choose a room.";
        if (!form.purpose.trim()) e.purpose = "Required.";
        if (!form.date) e.date = "Required.";
        else if (!series && form.date < today()) e.date = "Can't be in the past.";
        if (!form.startTime) e.startTime = "Required.";
        if (!form.endTime) e.endTime = "Required.";
        else if (form.startTime && form.endTime <= form.startTime) e.endTime = "Must be after the start time.";
        if (repeats && (!/^\d+$/.test(form.occurrences) || +form.occurrences < 1 || +form.occurrences > 52))
            e.occurrences = "Whole number from 1 to 52.";
        return e;
    }

    async function save() {
        const found = validate();
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        const input = {
            roomId: Number(form.roomId),
            purpose: form.purpose.trim(),
            recurrence: form.recurrence,
            startsOn: form.date,
            startTime: `${form.startTime}:00`,
            endTime: `${form.endTime}:00`,
            occurrences: repeats ? Number(form.occurrences) : 1,
        };

        try {
            setSaving(true);
            setServerError("");
            if (series) await updateSeries(series.id, input);
            else await createSeries(input);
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
            <DialogTitle>{series ? `Edit series #${series.id}` : "Add series"}</DialogTitle>
            <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: "8px !important" }}>
                {series && (
                    <Alert severity="info">
                        Saving recreates every booking in this series from these settings.
                        Individual status changes inside the series are reset to the series' first status.
                    </Alert>
                )}
                {serverError && <Alert severity="error">{serverError}</Alert>}

                <TextField select label="Room" required value={form.roomId}
                    onChange={(e) => set("roomId", e.target.value)}
                    error={!!errors.roomId} helperText={errors.roomId}>
                    {rooms.map((r) => (
                        <MenuItem key={r.id} value={String(r.id)}>{r.name} (capacity {r.capacity})</MenuItem>
                    ))}
                </TextField>

                <TextField label="Purpose" required value={form.purpose}
                    onChange={(e) => set("purpose", e.target.value)}
                    error={!!errors.purpose} helperText={errors.purpose ?? `${form.purpose.length}/200`}
                    slotProps={{ htmlInput: { maxLength: 200 } }} />

                <TextField select label="Repeat" value={form.recurrence}
                    onChange={(e) => set("recurrence", e.target.value)}>
                    {RECURRENCES.map((r) => <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>)}
                </TextField>

                <TextField type="date" label={repeats ? "First date" : "Date"} required value={form.date}
                    onChange={(e) => set("date", e.target.value)}
                    error={!!errors.date} helperText={errors.date}
                    slotProps={{ inputLabel: { shrink: true } }} />

                <TextField type="time" label="Start time" required value={form.startTime}
                    onChange={(e) => set("startTime", e.target.value)}
                    error={!!errors.startTime} helperText={errors.startTime}
                    slotProps={{ inputLabel: { shrink: true } }} />

                <TextField type="time" label="End time" required value={form.endTime}
                    onChange={(e) => set("endTime", e.target.value)}
                    error={!!errors.endTime} helperText={errors.endTime}
                    slotProps={{ inputLabel: { shrink: true } }} />

                {repeats && (
                    <TextField label="Number of bookings" value={form.occurrences}
                        onChange={(e) => set("occurrences", e.target.value.replace(/\D/g, "").slice(0, 2))}
                        error={!!errors.occurrences} helperText={errors.occurrences ?? "1 to 52"}
                        slotProps={{ htmlInput: { inputMode: "numeric" } }} />
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={saving}>Cancel</Button>
                <Button variant="contained" onClick={save} disabled={saving}>
                    {saving ? "Saving..." : "Save"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default SeriesFormDialog;