import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { API_URL } from "../config";

export interface AuthUser {
	username: string;
	role: string;
}

interface AuthContextValue {
	user: AuthUser | null;
	isLoading: boolean;
	login: (login: string, password: string) => Promise<string | null>;
	register: (username: string, email: string, password: string) => Promise<string | null>;
	logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function readError(response: Response): Promise<string> {
	if (response.status === 401) return "Wrong username/email or password.";
	try {
		const data = await response.json();
		if (typeof data === "string") return data;
		if (data?.errors) return (Object.values(data.errors) as string[][]).flat().join(" ");
		if (data?.title) return data.title;
	} catch {}
	return "Something went wrong. Please try again.";
}

async function authRequest(path: string, body: unknown): Promise<{ user?: AuthUser; error?: string }> {
	try {
		const response = await fetch(`${API_URL}/auth/${path}`, {
			method: "POST",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
		});
		if (!response.ok) return { error: await readError(response) };
		return { user: await response.json() };
	} catch {
		return { error: "Cannot reach the server." };
	}
}

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<AuthUser | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const loadUser = async () => {
			try {
				const response = await fetch(`${API_URL}/auth/me`, { credentials: "include" });
				if (response.status === 200) setUser(await response.json());
			} catch {
			} finally {
				setIsLoading(false);
			}
		};
		loadUser();
	}, []);

	const login = async (loginValue: string, password: string) => {
		const result = await authRequest("login", { login: loginValue, password });
		if (result.user) setUser(result.user);
		return result.error ?? null;
	};

	const register = async (username: string, email: string, password: string) => {
		const result = await authRequest("register", { username, email, password });
		if (result.user) setUser(result.user);
		return result.error ?? null;
	};

	const logout = async () => {
		try {
			await fetch(`${API_URL}/auth/logout`, { method: "POST", credentials: "include" });
		} catch {}
		setUser(null);
	};

	return <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
	return ctx;
}
