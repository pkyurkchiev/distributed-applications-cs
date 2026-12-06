import { Box, Button, TablePagination, TableRow, TableSortLabel } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { formatDateTime, type Booking } from "../services/bookings_services";
import { GhTable, GhTableBody, GhTableCell, GhTableHead, GhTableRow } from "../styled_elements/dashboard";

export type BookingAction = "approve" | "reject" | "delete";

interface BookingsTableProps {
    bookings: Booking[];
    enableControls?: boolean;                                  // sorting + pagination (Level 1+)
    onAction?: (action: BookingAction, booking: Booking) => void; // admin only
}

type SortKey = "roomNumber" | "purpose" | "startsAt" | "endsAt" | "status" | "createdAt";
type Order = "asc" | "desc";

const columns: { key: SortKey; label: string }[] = [
    { key: "roomNumber", label: "Room" },
    { key: "purpose", label: "Purpose" },
    { key: "startsAt", label: "Start" },
    { key: "endsAt", label: "End" },
    { key: "status", label: "Status" },
    { key: "createdAt", label: "Created" },
];

function compare(a: Booking, b: Booking, key: SortKey): number {
    return (a[key] ?? "").localeCompare(b[key] ?? "", undefined, { numeric: true });
}

function BookingsTable({ bookings, enableControls = true, onAction }: BookingsTableProps) {
    const [sortKey, setSortKey] = useState<SortKey>("startsAt");
    const [order, setOrder] = useState<Order>("asc");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    useEffect(() => setPage(0), [bookings]);

    // How many bookings of each series are in the current list
    const seriesCounts = useMemo(() => {
        const counts = new Map<number, number>();
        bookings.forEach((b) => counts.set(b.seriesId, (counts.get(b.seriesId) ?? 0) + 1));
        return counts;
    }, [bookings]);

    function handleSort(key: SortKey) {
        if (key === sortKey) setOrder(order === "asc" ? "desc" : "asc");
        else { setSortKey(key); setOrder("asc"); }
        setPage(0);
    }

    const visible = useMemo(() => {
        if (!enableControls) return bookings;
        const sorted = [...bookings].sort((a, b) => {
            const r = compare(a, b, sortKey);
            return order === "asc" ? r : -r;
        });
        return sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    }, [bookings, enableControls, sortKey, order, page, rowsPerPage]);

    return (
        <Box>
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
                                ) : col.label}
                            </GhTableCell>
                        ))}
                        <GhTableCell>Series</GhTableCell>
                        {onAction && <GhTableCell>Actions</GhTableCell>}
                    </TableRow>
                </GhTableHead>
                <GhTableBody>
                    {visible.map((b) => {
                        const n = seriesCounts.get(b.seriesId) ?? 1;
                        return (
                            <GhTableRow key={b.id}>
                                <GhTableCell>{b.roomNumber}</GhTableCell>
                                <GhTableCell>{b.purpose}</GhTableCell>
                                <GhTableCell>{formatDateTime(b.startsAt)}</GhTableCell>
                                <GhTableCell>{formatDateTime(b.endsAt)}</GhTableCell>
                                <GhTableCell>{b.status}</GhTableCell>
                                <GhTableCell>{formatDateTime(b.createdAt)}</GhTableCell>
                                <GhTableCell>{n > 1 ? `#${b.seriesId} (${n} bookings)` : "Single"}</GhTableCell>
                                {onAction && (
                                    <GhTableCell>
                                        <Button size="small" disabled={b.status === "confirmed"}
                                            onClick={() => onAction("approve", b)}>Approve</Button>
                                        <Button size="small" color="warning" disabled={b.status === "cancelled"}
                                            onClick={() => onAction("reject", b)}>Reject</Button>
                                        <Button size="small" color="error"
                                            onClick={() => onAction("delete", b)}>Delete</Button>
                                    </GhTableCell>
                                )}
                            </GhTableRow>
                        );
                    })}
                </GhTableBody>
            </GhTable>

            {enableControls && (
                <TablePagination
                    component="div"
                    count={bookings.length}
                    page={page}
                    onPageChange={(_, p) => setPage(p)}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                    rowsPerPageOptions={[5, 10, 25]}
                    sx={{ color: "inherit" }}
                />
            )}
        </Box>
    );
}

export default BookingsTable;