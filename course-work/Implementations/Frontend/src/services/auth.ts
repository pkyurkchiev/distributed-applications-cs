export type Role = "Guest" | "Student" | "Staff" | "Admin";

export const hasLevel1 = (role: Role) => role !== "Guest";
export const isAdmin = (role: Role) => role === "Admin";

export function clearSession() {
    ["accessToken", "user", "userName", "userRole"].forEach((k) => localStorage.removeItem(k));
}

function tokenExpired(token: string): boolean {
    try {
        const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
        return typeof payload.exp === "number" && payload.exp * 1000 < Date.now();
    } catch {
        return true; // unreadable token counts as invalid
    }
}

export function getRole(): Role {
    const token = localStorage.getItem("accessToken");
    if (token && tokenExpired(token)) clearSession();

    const role = localStorage.getItem("userRole");
    return token && (role === "Student" || role === "Staff" || role === "Admin") ? role : "Guest";
}

export function authHeaders(): HeadersInit {
    const token = localStorage.getItem("accessToken");
    return {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}