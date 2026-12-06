import { authHeaders, clearSession } from "./auth";

export interface Booking {
    id: number;
    seriesId: number;
    roomNumber: string;
    startsAt: string;
    endsAt: string;
    createdAt: string;
    status: string;
    purpose?: string;
}

export interface BookingGetReqeust {
    roomName?: string,
    status?: string;
    startTime?: string,
    endTime?: string,
}

export type Recurrence = "Once" | "Daily" | "Weekly" | "Biweekly";

export interface Series {
    id: number;
    roomId: number;
    roomNumber: string;
    createdBy: string;
    purpose: string;
    recurPattern: string;
    startsOn: string;
    startTime: string;
    endTime: string;
    occurrences: number;
}

export interface SeriesInput {
    roomId: number;
    purpose: string;
    recurrence: Recurrence;
    startsOn: string;
    startTime: string;
    endTime: string;
    occurrences: number;
}

const BASE = "http://localhost:5227";

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
});

export function formatDateTime(iso: string): string {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? iso : dateTimeFormatter.format(d);
}


async function readError(res: Response): Promise<string> {
    if (res.status === 401) return "You must be logged in.";
    if (res.status === 403) return "You don't have permission.";
    try {
        const body = await res.json();
        if (body.message) return body.message;
        if (body.errors) return Object.values(body.errors).flat().join(" ");
    } catch { /* no JSON body */ }
    return `Request failed (${res.status}).`;
}

export async function getBookings(request: BookingGetReqeust): Promise<Booking[]> {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(request)) {
        if (value !== undefined && value !== null && value !== "") {
            params.append(key, String(value));
        }
    }

    const qs = params.toString();
    const token = localStorage.getItem("accessToken");
    const res = await fetch(`${BASE}/Bookings${qs ? `?${qs}` : ""}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (res.status === 401) {
        clearSession();
        return [];
    }
    if (!res.ok) throw new Error(`Bookings request failed: ${res.status} ${await res.text()}`);
    return await res.json();
}

export async function createSeries(input: SeriesInput): Promise<void> {
    const res = await fetch(`${BASE}/Bookings/series`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error(await readError(res));
}

export async function setBookingStatus(id: number, status: string): Promise<void> {
    const res = await fetch(`${BASE}/Bookings/${id}/status`, {
        method: "PATCH", headers: authHeaders(), body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error(await readError(res));
}

export async function setSeriesStatus(seriesId: number, status: string): Promise<void> {
    const res = await fetch(`${BASE}/Bookings/series/${seriesId}/status`, {
        method: "PATCH", headers: authHeaders(), body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error(await readError(res));
}

export async function deleteBooking(id: number): Promise<void> {
    const res = await fetch(`${BASE}/Bookings/${id}`, { method: "DELETE", headers: authHeaders() });
    if (!res.ok) throw new Error(await readError(res));
}

export async function deleteSeries(seriesId: number): Promise<void> {
    const res = await fetch(`${BASE}/Bookings/series/${seriesId}`, { method: "DELETE", headers: authHeaders() });
    if (!res.ok) throw new Error(await readError(res));
}

export async function getSeries(): Promise<Series[]> {
    const res = await fetch(`${BASE}/Bookings/series`, { headers: authHeaders() });
    if (res.status === 401) {
        clearSession();
        return [];
    }
    if (!res.ok) throw new Error(await readError(res));
    return await res.json();
}

export async function updateSeries(id: number, input: SeriesInput): Promise<void> {
    const res = await fetch(`${BASE}/Bookings/series/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error(await readError(res));
}