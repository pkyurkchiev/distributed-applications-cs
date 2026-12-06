import { Box, Button, TablePagination, TableRow, TableSortLabel } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { type Series } from "../services/bookings_services";
import { GhTable, GhTableBody, GhTableCell, GhTableHead, GhTableRow } from "../styled_elements/dashboard";

interface SeriesTableProps {
    series: Series[];
    onEdit: (s: Series) => void;
    onDelete: (s: Series) => void;
}

type SortKey = "roomNumber" | "purpose" | "recurPattern" | "startsOn" | "startTime" | "occurrences" | "createdBy";
type Order = "asc" | "desc";

const columns: { key: SortKey; label: string }[] = [
    { key: "roomNumber", label: "Room" },
    { key: "purpose", label: "Purpose" },
    { key: "recurPattern", label: "Repeats" },
    { key: "startsOn", label: "First date" },
    { key: "startTime", label: "Time" },
    { key: "occurrences", label: "Bookings" },
    { key: "createdBy", label: "Created by" },
];

function compare(a: Series, b: Series, key: SortKey): number {
    const x = a[key];
    const y = b[key];
    if (typeof x === "number" && typeof y === "number") return x - y;
    return String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: "base" });
}

function SeriesTable({ series, onEdit, onDelete }: SeriesTableProps) {
    const [sortKey, setSortKey] = useState<SortKey>("startsOn");
    const [order, setOrder] = useState<Order>("desc");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    useEffect(() => setPage(0), [series]);

    function handleSort(key: SortKey) {
        if (key === sortKey) setOrder(order === "asc" ? "desc" : "asc");
        else { setSortKey(key); setOrder("asc"); }
        setPage(0);
    }

    const visible = useMemo(() => {
        const sorted = [...series].sort((a, b) => {
            const r = compare(a, b, sortKey);
            return order === "asc" ? r : -r;
        });
        return sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    }, [series, sortKey, order, page, rowsPerPage]);

    return (
        <Box>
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
                    {visible.map((s) => (
                        <GhTableRow key={s.id}>
                            <GhTableCell>{s.roomNumber}</GhTableCell>
                            <GhTableCell>{s.purpose}</GhTableCell>
                            <GhTableCell>{s.recurPattern}</GhTableCell>
                            <GhTableCell>{s.startsOn}</GhTableCell>
                            <GhTableCell>{s.startTime.slice(0, 5)} - {s.endTime.slice(0, 5)}</GhTableCell>
                            <GhTableCell>{s.occurrences}</GhTableCell>
                            <GhTableCell>{s.createdBy}</GhTableCell>
                            <GhTableCell>
                                <Button size="small" onClick={() => onEdit(s)}>Edit</Button>
                                <Button size="small" color="error" onClick={() => onDelete(s)}>Delete</Button>
                            </GhTableCell>
                        </GhTableRow>
                    ))}
                </GhTableBody>
            </GhTable>

            <TablePagination
                component="div"
                count={series.length}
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

export default SeriesTable;