import {
    Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent,
    DialogTitle, MenuItem, TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
    createUser, deleteUser, getUsers, resetPassword, updateUser,
    type GetUsersRequest, type User, type UserInput,
} from "../services/users_service";
import UsersTable from "../components/UsersTable";
import { RoomsPageBody } from "../styled_elements/room";
import { Controls } from "../styled_elements/bookings";
import { CustomSelect } from "../styled_elements/dashboard";
import { getRole, isAdmin } from "../services/auth";

function currentUserId(): number | null {
    try {
        const id = JSON.parse(localStorage.getItem("user") ?? "null")?.id;
        return typeof id === "number" ? id : null;
    } catch {
        return null;
    }
}

function UsersPage() {
    const admin = isAdmin(getRole());

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [isActive, setIsActive] = useState("");

    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [actionError, setActionError] = useState("");

    const [pwUser, setPwUser] = useState<User | null>(null);
    const [pw, setPw] = useState("");
    const [pwError, setPwError] = useState("");

    useEffect(() => {
        if (!admin) return;
        let cancelled = false;

        (async () => {
            try {
                setIsLoading(true);
                const filter: GetUsersRequest = {
                    username: username || undefined,
                    email: email || undefined,
                    role: role || undefined,
                    isActive: isActive === "" ? undefined : isActive === "Yes",
                };
                const list = await getUsers(filter);
                if (!cancelled) setUsers(list);
            } catch (e) {
                if (!cancelled) setActionError(e instanceof Error ? e.message : "Loading failed.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();

        return () => { cancelled = true; };
    }, [admin, username, email, role, isActive, reloadKey]);

    // Not an admin: send to Home (the backend returns 403 anyway)
    if (!admin) return <Navigate to="/home" replace />;

    // Errors are thrown on purpose: the table row shows them under the row
    async function handleSave(id: number | null, input: UserInput) {
        if (id === null) await createUser(input);
        else await updateUser(id, input);
        setReloadKey((k) => k + 1);
    }

    async function handleDelete(user: User) {
        if (!window.confirm(`Delete user ${user.username}?`)) return;
        try {
            setActionError("");
            await deleteUser(user.id);
            setReloadKey((k) => k + 1);
        } catch (e) {
            setActionError(e instanceof Error ? e.message : "Delete failed.");
        }
    }

    async function submitPassword() {
        if (pw.length < 6 || pw.length > 100) {
            setPwError("Password must be 6 to 100 characters.");
            return;
        }
        try {
            await resetPassword(pwUser!.id, pw);
            setPwUser(null);
            setPw("");
            setPwError("");
        } catch (e) {
            setPwError(e instanceof Error ? e.message : "Failed.");
        }
    }

    return (
        <RoomsPageBody>
            <Controls sx={{ color: "white" }}>
                <h2>Users and permissions</h2>
                <CustomSelect placeholder="Username" value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    slotProps={{ htmlInput: { maxLength: 50 } }} />
                <CustomSelect placeholder="Email" value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    slotProps={{ htmlInput: { maxLength: 150 } }} />
                <CustomSelect select label="Role" value={role}
                    onChange={(e) => setRole(e.target.value)} sx={{ minWidth: 140 }}>
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="Student">Student</MenuItem>
                    <MenuItem value="Staff">Staff</MenuItem>
                    <MenuItem value="Admin">Admin</MenuItem>
                </CustomSelect>
                <CustomSelect select label="Active" value={isActive}
                    onChange={(e) => setIsActive(e.target.value)} sx={{ minWidth: 120 }}>
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="Yes">Yes</MenuItem>
                    <MenuItem value="No">No</MenuItem>
                </CustomSelect>
            </Controls>

            <Box sx={{ paddingLeft: "5%", paddingTop: "5%" }}>
                {actionError && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setActionError("")}>{actionError}</Alert>}
                {isLoading && users.length === 0
                    ? <CircularProgress />
                    : <UsersTable
                        users={users}
                        currentUserId={currentUserId()}
                        onSave={handleSave}
                        onDelete={handleDelete}
                        onResetPassword={(u) => { setPwUser(u); setPw(""); setPwError(""); }}
                    />}
            </Box>

            <Dialog open={pwUser !== null} onClose={() => setPwUser(null)} fullWidth maxWidth="xs">
                <DialogTitle>New password for {pwUser?.username}</DialogTitle>
                <DialogContent sx={{ pt: "8px !important" }}>
                    <TextField label="Password" type="password" fullWidth value={pw}
                        onChange={(e) => setPw(e.target.value)}
                        error={!!pwError} helperText={pwError || "6 to 100 characters"}
                        slotProps={{ htmlInput: { maxLength: 100 } }} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setPwUser(null)}>Cancel</Button>
                    <Button variant="contained" onClick={submitPassword}>Save</Button>
                </DialogActions>
            </Dialog>
        </RoomsPageBody>
    );
}

export default UsersPage;