import { authHeaders, clearSession } from "./auth";

export interface Room {
    id: number;
    name: string;
    roomType: string;
    capacity: number;
    requiresApproval: boolean;
    isActive: boolean;
    notes: string;
    areaSqm: number
}
export type GetRoomRequest = {
    name?: string,
    roomType?: string,
    minCapacity?: number,
    maxCapacity?: number,
    requiresApproval?: boolean,
    isActive?: boolean
};

export interface RoomInput {
    name: string;
    roomType: string;
    capacity: number;
    requiresApproval: boolean;
    isActive: boolean;
    notes?: string | null;
    areaSqm?: number | null;
};


const ROOMS_URL = "http://localhost:5227/Rooms";

async function readError(res: Response): Promise<string> {
    if (res.status === 401) return "You must be logged in.";
    if (res.status === 403) return "Only administrators can do this.";
    try {
        const body = await res.json();
        if (body.message) return body.message;
        if (body.errors) return Object.values(body.errors).flat().join(" ");
    } catch { /* no JSON body */ }
    return `Request failed (${res.status}).`;
}

export async function getRooms(request: GetRoomRequest): Promise<Room[]> {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(request)) {
        if (value !== undefined && value !== null && value !== "") {
            params.append(key, String(value));
        }
    }
    const qs = params.toString();

    const res = await fetch(`${ROOMS_URL}/${qs ? `?${qs}` : ""}`, {
        headers: authHeaders(),
    });

    if (res.status === 401) {//401 meanse not valid credentials
        clearSession();
        return getRooms(request);
    }

    if (!res.ok) return [];

    return await res.json();
}

export async function createRoom(input: RoomInput): Promise<void> {
    const res = await fetch(ROOMS_URL, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error(await readError(res));
}

export async function updateRoom(id: number, input: RoomInput): Promise<void> {
    const res = await fetch(`${ROOMS_URL}/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error(await readError(res));
}

export async function deleteRoom(id: number): Promise<void> {
    const res = await fetch(`${ROOMS_URL}/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
    });
    if (!res.ok) throw new Error(await readError(res));
}