import { Alert, Box, CircularProgress, MenuItem } from "@mui/material";
import { useEffect, useState } from "react";
import {
    createRoom, deleteRoom, getRooms, updateRoom,
    type GetRoomRequest, type Room, type RoomInput,
} from "../services/rooms_service";
import RoomsTable from "../components/RoomsTable";
import { RoomsPageBody } from "../styled_elements/room";
import { Controls } from "../styled_elements/bookings";
import { CustomSelect } from "../styled_elements/dashboard";
import { getRole, hasLevel1, isAdmin } from "../services/auth";

const digitsOnly = (value: string) => value.replace(/\D/g, "").slice(0, 5);

function RoomsPage() {
    const role = getRole();
    const level1 = hasLevel1(role);
    const admin = isAdmin(role);

    const [name, setName] = useState("");
    const [minCapacity, setMinCapacity] = useState("");
    const [maxCapacity, setMaxCapacity] = useState("");
    const [roomType, setRoomType] = useState("");
    const [isActive, setIsActive] = useState("");
    const [requiresApproval, setRequiresApproval] = useState("");

    const [roomsList, setRoomsList] = useState<Room[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [actionError, setActionError] = useState("");

    function buildFilter(): GetRoomRequest {
        if (!level1) return {};
        return {
            name: name || undefined,
            minCapacity: minCapacity ? Number(minCapacity) : undefined,
            maxCapacity: maxCapacity ? Number(maxCapacity) : undefined,
            roomType: roomType || undefined,
            isActive: isActive === "" ? undefined : isActive === "Yes",
            requiresApproval: requiresApproval === "" ? undefined : requiresApproval === "Yes",
        };
    }

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setIsLoading(true);
            try {
                const res = await getRooms(buildFilter());
                if (!cancelled) setRoomsList(res);
            } catch (error) {
                if (!cancelled) console.error("Fetching rooms failed:", error);
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        }

        load();
        return () => { cancelled = true; };
    }, [name, minCapacity, maxCapacity, roomType, isActive, requiresApproval, reloadKey]);

    // Errors are thrown on purpose: the table row catches them and shows them under the row
    async function handleSave(id: number | null, input: RoomInput) {
        if (id === null) await createRoom(input);
        else await updateRoom(id, input);
        setReloadKey((k) => k + 1);
    }

    async function handleDelete(room: Room) {
        if (!window.confirm(`Delete room ${room.name}?`)) return;
        try {
            setActionError("");
            await deleteRoom(room.id);
            setReloadKey((k) => k + 1);
        } catch (e) {
            setActionError(e instanceof Error ? e.message : "Delete failed.");
        }
    }

    return (
        <RoomsPageBody>
            <Controls sx={{ color: "white" }}>
                <h2>Rooms</h2>

                {level1 && (
                    <>
                        <CustomSelect
                            placeholder="Room name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            slotProps={{ htmlInput: { maxLength: 50 } }}
                        />
                        <CustomSelect
                            placeholder="Min Capacity"
                            value={minCapacity}
                            onChange={(e) => setMinCapacity(digitsOnly(e.target.value))}
                            slotProps={{ htmlInput: { inputMode: "numeric" } }}

                        />
                        <CustomSelect
                            placeholder="Max Capacity"
                            value={maxCapacity}
                            onChange={(e) => setMaxCapacity(digitsOnly(e.target.value))}
                            slotProps={{ htmlInput: { inputMode: "numeric" } }}
                        />
                        <CustomSelect
                            select
                            label="Room Type"
                            value={roomType}
                            onChange={(e) => setRoomType(e.target.value)}
                            sx={{ minWidth: 180 }}
                        >
                            <MenuItem value="">All</MenuItem>
                            <MenuItem value="LectureHall">Lecture Hall</MenuItem>
                            <MenuItem value="ComputerRoom">Computer Room</MenuItem>
                            <MenuItem value="Lab">Lab</MenuItem>
                            <MenuItem value="SeminarRoom">Seminar Room</MenuItem>
                        </CustomSelect>
                        <CustomSelect
                            select
                            label="Is Active"
                            value={isActive}
                            onChange={(e) => setIsActive(e.target.value)}
                            sx={{ minWidth: 140 }}
                        >
                            <MenuItem value="">All</MenuItem>
                            <MenuItem value="Yes">Yes</MenuItem>
                            <MenuItem value="No">No</MenuItem>
                        </CustomSelect>
                        <CustomSelect
                            select
                            label="Requires Approval"
                            value={requiresApproval}
                            onChange={(e) => setRequiresApproval(e.target.value)}
                            sx={{ minWidth: 180 }}
                            slotProps={{ htmlInput: { maxLength: 500 } }}

                        >
                            <MenuItem value="">All</MenuItem>
                            <MenuItem value="Yes">Yes</MenuItem>
                            <MenuItem value="No">No</MenuItem>
                        </CustomSelect>
                    </>
                )}
            </Controls>

            <Box sx={{ paddingLeft: "5%", paddingTop: "5%" }}>
                {actionError && <Alert severity="error" sx={{ mb: 2 }}>{actionError}</Alert>}
                {isLoading && roomsList.length === 0
                    ? <CircularProgress />
                    : <RoomsTable
                        rooms={roomsList}
                        enableControls={level1}
                        onSave={admin ? handleSave : undefined}
                        onDelete={admin ? handleDelete : undefined}
                    />}
            </Box>
        </RoomsPageBody>
    );
}

export default RoomsPage;