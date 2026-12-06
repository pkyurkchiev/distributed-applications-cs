import { Table, TableBody, TableCell, TableRow } from "@mui/material";

interface InventoryItem {
    id: number,
    room_number: number,
    room_type: number,
    capacity: number,
    floor: number,
    status: number,
    notes: string
}

interface InventoryTableProps {
    inventory: InventoryItem[];
    onDelete: (id: string) => void
    onEdit: (id: string) => void
}

function AdminDashboardTable(props: InventoryTableProps) {
    return (
        <Table>
            <TableRow>
                <TableCell>Room Number</TableCell>
                <TableCell>Room Type</TableCell>
                <TableCell>Capacity</TableCell>
                <TableCell>Floor</TableCell>
                <TableCell>Room Status</TableCell>
                <TableCell>Notes</TableCell>
            </TableRow>

            <TableBody>
                {
                    props.inventory.map((item) => {
                        return (
                            <TableRow>
                                <TableCell>{item.room_number}</TableCell>
                                <TableCell>{item.room_type}</TableCell>
                                <TableCell>{item.capacity}</TableCell>
                                <TableCell>{item.floor}</TableCell>
                                <TableCell>{item.status}</TableCell>
                                <TableCell>{item.notes}</TableCell>
                            </TableRow>
                        );
                    })
                }
            </TableBody>
        </Table>
    );
}

export default AdminDashboardTable;