export type UserModel = {
    username: string;
    password: string;
    email: string;
    fullName?: string;   // optional; backend defaults to username if absent
};

export type AuthUser = {
    id: number;
    username: string;
    email: string;
    fullName: string;
    role: string;
};

export type LoginResponse = {
    accessToken: string;
    tokenType: string;
    expiresIn: number;
    user: AuthUser;
};

const BASE = "http://localhost:5227/";

export async function register(user: UserModel) {
    const res = await fetch(BASE + "Auth/Register", {
        headers: {
            "Content-Type": "application/json"
        },
        method: "POST",
        body: JSON.stringify(user)
    });

    const info = await res.json();
    console.log("---------------------------------");
    console.log(info);
    console.log("---------------------------------");
    return info;
}


export async function login(username: string, password: string): Promise<LoginResponse | null> {
    const res = await fetch(`${BASE}Auth/Login`, {
        headers: { "Content-Type": "application/json" },
        method: "POST",
        body: JSON.stringify({ username, password })
    });

    if (!res.ok) return null;   // 401 on bad credentials, 400 on bad body

    return await res.json();
}