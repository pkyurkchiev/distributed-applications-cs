import { Alert, Box, Button, CircularProgress, MenuItem } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { deleteSeries, getSeries, type Series } from "../services/bookings_services";
import SeriesTable from "../components/SeriesTable";
import { RoomsPageBody } from "../styled_elements/room";
import { Controls } from "../styled_elements/bookings";
import { CustomSelect } from "../styled_elements/dashboard";
import { getRole, isAdmin } from "../services/auth";
import SeriesFormDialog from "../components/SeriesFromDialog";

const has = (value: string, term: string) => value.toLowerCase().includes(term.trim().toLowerCase());

function SeriesPage() {
    const admin = isAdmin(getRole());

    const [room, setRoom] = useState("");
    const [purpose, setPurpose] = useState("");
    const [createdBy, setCreatedBy] = useState("");
    const [recurrence, setRecurrence] = useState("");

    const [all, setAll] = useState<Series[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [actionError, setActionError] = useState("");

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Series | null>(null);

    useEffect(() => {
        if (!admin) return;
        let cancelled = false;

        (async () => {
            try {
                setIsLoading(true);
                const list = await getSeries();
                if (!cancelled) setAll(list);
            } catch (e) {
                if (!cancelled) setActionError(e instanceof Error ? e.message : "Loading failed.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();

        return () => { cancelled = true; };
    }, [admin, reloadKey]);

    const filtered = useMemo(() => all.filter((s) =>
        has(s.roomNumber, room) &&
        has(s.purpose, purpose) &&
        has(s.createdBy, createdBy) &&
        (recurrence === "" || s.recurPattern === recurrence)
    ), [all, room, purpose, createdBy, recurrence]);

    if (!admin) return <Navigate to="/home" replace />;

    async function handleDelete(s: Series) {
        if (!window.confirm(`Delete series #${s.id} and all its ${s.occurrences} booking(s)?`)) return;
        try {
            setActionError("");
            await deleteSeries(s.id);
            setReloadKey((k) => k + 1);
        } catch (e) {
            setActionError(e instanceof Error ? e.message : "Delete failed.");
        }
    }

    return (
        <RoomsPageBody>
            <Controls sx={{ color: "white" }}>
                <h2>Booking series</h2>
                <CustomSelect placeholder="Room" value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    slotProps={{ htmlInput: { maxLength: 50 } }} />
                <CustomSelect placeholder="Purpose" value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    slotProps={{ htmlInput: { maxLength: 200 } }} />
                <CustomSelect placeholder="Created by" value={createdBy}
                    onChange={(e) => setCreatedBy(e.target.value)}
                    slotProps={{ htmlInput: { maxLength: 50 } }} />
                <CustomSelect select label="Repeats" value={recurrence}
                    onChange={(e) => setRecurrence(e.target.value)} sx={{ minWidth: 150 }}>
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="Once">Once</MenuItem>
                    <MenuItem value="Daily">Daily</MenuItem>
                    <MenuItem value="Weekly">Weekly</MenuItem>
                    <MenuItem value="Biweekly">Biweekly</MenuItem>
                </CustomSelect>
                <Button variant="contained" onClick={() => { setEditing(null); setDialogOpen(true); }}>
                    Add series
                </Button>
            </Controls>

            <Box sx={{ paddingLeft: "5%", paddingTop: "5%" }}>
                {actionError && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setActionError("")}>{actionError}</Alert>}
                {isLoading && all.length === 0
                    ? <CircularProgress />
                    : <SeriesTable
                        series={filtered}
                        onEdit={(s) => { setEditing(s); setDialogOpen(true); }}
                        onDelete={handleDelete}
                    />}
            </Box>

            <SeriesFormDialog
                open={dialogOpen}
                series={editing}
                onClose={() => setDialogOpen(false)}
                onSaved={() => setReloadKey((k) => k + 1)}
            />
        </RoomsPageBody>
    );
}

export default SeriesPage;