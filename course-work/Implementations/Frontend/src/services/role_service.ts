export type Role = "Guest" | "Student" | "Staff" | "Admin";

export function getCurrentRole(): Role {
    if (!localStorage.getItem("accessToken")) return "Guest";

    try {
        const raw = localStorage.getItem("user");
        const role = String(JSON.parse(raw ?? "{}")?.role ?? "").toLowerCase();

        if (role === "admin") return "Admin";
        if (role === "staff") return "Staff";
        if (role === "student") return "Student";
    } catch {
        // corrupted value in storage: treat as guest
    }
    return "Guest";
}