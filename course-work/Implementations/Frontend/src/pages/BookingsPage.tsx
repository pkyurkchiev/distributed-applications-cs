import {
    Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent,
    DialogContentText, DialogTitle, MenuItem,
} from "@mui/material";
import { useEffect, useState } from "react";
import { BookingsPageBody, Controls } from "../styled_elements/bookings";
import {
    deleteBooking, deleteSeries, getBookings, setBookingStatus, setSeriesStatus,
    type Booking, type BookingGetReqeust,
} from "../services/bookings_services";
import BookingsTable, { type BookingAction } from "../components/BookingsTable";
import BookingRequestDialog from "../components/BookingRequestDialog";
import { CustomSelect } from "../styled_elements/dashboard";
import { getRole, hasLevel1, isAdmin } from "../services/auth";

function todayStr(): string {
    return new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
}

const LABELS: Record<BookingAction, string> = {
    approve: "Approve", reject: "Reject", delete: "Delete",
};

function BookingsPage() {
    const role = getRole();
    const level1 = hasLevel1(role);
    const admin = isAdmin(role);
    const canRequest = role === "Staff" || role === "Admin";

    const [roomName, setRoomName] = useState("");
    const [roomStatus, setRoomStatus] = useState("");
    const [date, setDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [actionError, setActionError] = useState("");

    const [requestOpen, setRequestOpen] = useState(false);
    const [pending, setPending] = useState<{ action: BookingAction; booking: Booking } | null>(null);

    function assembleFilter(): BookingGetReqeust {
        if (!level1) return {}; // guests can't filter

        const filter: BookingGetReqeust = {
            roomName: roomName || undefined,
            status: roomStatus || undefined,
        };

        if (!date && !startTime && !endTime) return filter;

        const day = date || todayStr();
        const dayStart = new Date(`${day}T00:00`);
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);

        const start = startTime ? new Date(`${day}T${startTime}`) : dayStart;
        const end = endTime ? new Date(`${day}T${endTime}`) : dayEnd;

        filter.startTime = start.toISOString();
        filter.endTime = end.toISOString();
        return filter;
    }

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                setIsLoading(true);
                const list = await getBookings(assembleFilter());
                if (!cancelled) setBookings(list);
            } catch (error) {
                console.error(error);
                if (!cancelled) setBookings([]);
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();

        return () => { cancelled = true; };
    }, [roomName, roomStatus, date, startTime, endTime, reloadKey]);

    function handleAction(action: BookingAction, booking: Booking) {
        const inSeries = bookings.filter((b) => b.seriesId === booking.seriesId).length > 1;
        if (inSeries) {
            setPending({ action, booking });          // ask: this one or the whole series?
        } else if (action !== "delete" || window.confirm("Delete this booking?")) {
            run(action, booking, false);
        }
    }

    async function run(action: BookingAction, booking: Booking, wholeSeries: boolean) {
        setPending(null);
        try {
            setActionError("");
            if (action === "delete") {
                if (wholeSeries) await deleteSeries(booking.seriesId);
                else await deleteBooking(booking.id);
            } else {
                const status = action === "approve" ? "confirmed" : "cancelled";
                if (wholeSeries) await setSeriesStatus(booking.seriesId, status);
                else await setBookingStatus(booking.id, status);
            }
            setReloadKey((k) => k + 1);
        } catch (e) {
            setActionError(e instanceof Error ? e.message : "Action failed.");
        }
    }

    return (
        <BookingsPageBody>
            <Controls>
                <h2>{level1 ? "Search bookings" : "Bookings"}</h2>

                {level1 && (
                    <>
                        <CustomSelect
                            label="Room name"
                            value={roomName}
                            onChange={(e) => setRoomName(e.target.value)}
                            slotProps={{ htmlInput: { maxLength: 50 } }}
                        />
                        <CustomSelect
                            select
                            label="Status"
                            value={roomStatus}
                            onChange={(e) => setRoomStatus(e.target.value)}
                            sx={{ minWidth: 160 }}
                        >
                            <MenuItem value="">Any</MenuItem>
                            <MenuItem value="pending">Pending</MenuItem>
                            <MenuItem value="confirmed">Confirmed</MenuItem>
                            <MenuItem value="cancelled">Cancelled</MenuItem>
                        </CustomSelect>
                        <CustomSelect
                            label="Date"
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                        <CustomSelect
                            type="time"
                            label="Start time"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                        <CustomSelect
                            type="time"
                            label="End time"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    </>
                )}

                {canRequest && (
                    <Button variant="contained" onClick={() => setRequestOpen(true)}>
                        Request booking
                    </Button>
                )}
            </Controls>

            <Box sx={{ paddingLeft: "5%", paddingTop: "5%" }}>
                {actionError && <Alert severity="error" sx={{ mb: 2 }}>{actionError}</Alert>}
                {isLoading && bookings.length === 0
                    ? <CircularProgress />
                    : <BookingsTable
                        bookings={bookings}
                        enableControls={level1}
                        onAction={admin ? handleAction : undefined}
                    />}
            </Box>

            {canRequest && (
                <BookingRequestDialog
                    open={requestOpen}
                    onClose={() => setRequestOpen(false)}
                    onSaved={() => setReloadKey((k) => k + 1)}
                />
            )}

            <Dialog open={pending !== null} onClose={() => setPending(null)}>
                <DialogTitle>{pending && LABELS[pending.action]}: which bookings?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        This booking is part of a recurring series. Apply the action to this booking only,
                        or to every booking in the series?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setPending(null)}>Cancel</Button>
                    <Button onClick={() => pending && run(pending.action, pending.booking, false)}>
                        This booking only
                    </Button>
                    <Button variant="contained" color={pending?.action === "delete" ? "error" : "primary"}
                        onClick={() => pending && run(pending.action, pending.booking, true)}>
                        Whole series
                    </Button>
                </DialogActions>
            </Dialog>
        </BookingsPageBody>
    );
}

export default BookingsPage;