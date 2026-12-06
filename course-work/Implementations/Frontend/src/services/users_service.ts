import { authHeaders, clearSession } from "./auth";

export interface User {
    id: number;
    username: string;
    email: string;
    fullName: string;
    role: string;
    isActive: boolean;
    createdAt: string;
}

export interface GetUsersRequest {
    username?: string;
    email?: string;
    role?: string;
    isActive?: boolean;
}

export interface UserInput {
    username: string;
    email: string;
    fullName: string;
    role: string;
    isActive: boolean;
    password?: string; // only used when creating
}

const URL = "http://localhost:5227/Users";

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

export async function getUsers(request: GetUsersRequest): Promise<User[]> {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(request)) {
        if (value !== undefined && value !== null && value !== "") params.append(key, String(value));
    }
    const qs = params.toString();
    const res = await fetch(`${URL}${qs ? `?${qs}` : ""}`, { headers: authHeaders() });

    if (res.status === 401) {
        clearSession();
        return [];
    }
    if (!res.ok) throw new Error(await readError(res));
    return await res.json();
}

export async function createUser(input: UserInput): Promise<void> {
    const res = await fetch(URL, { method: "POST", headers: authHeaders(), body: JSON.stringify(input) });
    if (!res.ok) throw new Error(await readError(res));
}

export async function updateUser(id: number, input: UserInput): Promise<void> {
    const { password, ...body } = input;
    const res = await fetch(`${URL}/${id}`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(body) });
    if (!res.ok) throw new Error(await readError(res));
}

export async function deleteUser(id: number): Promise<void> {
    const res = await fetch(`${URL}/${id}`, { method: "DELETE", headers: authHeaders() });
    if (!res.ok) throw new Error(await readError(res));
}

export async function resetPassword(id: number, password: string): Promise<void> {
    const res = await fetch(`${URL}/${id}/password`, {
        method: "PUT", headers: authHeaders(), body: JSON.stringify({ password }),
    });
    if (!res.ok) throw new Error(await readError(res));
}