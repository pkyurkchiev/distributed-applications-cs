import { useState, type FormEvent } from "react";
import { Alert, Box, TextField, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthCard } from "../components/AuthCard";
import { StyledLogButton, AuthLink, authFieldSx } from "../components/styled/StyledComponents";

function RegisterPage() {
	const { register } = useAuth();
	const navigate = useNavigate();

	const [username, setUsername] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirm, setConfirm] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleSubmit = async (e: FormEvent) => {
		e.preventDefault();
		if (password !== confirm) {
			setError("Passwords do not match.");
			return;
		}

		setIsSubmitting(true);
		setError(null);

		const result = await register(username, email, password);

		setIsSubmitting(false);
		if (result) setError(result);
		else navigate("/");
	};

	return (
		<AuthCard title="Register">
			<Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
				{error && <Alert severity="error">{error}</Alert>}
				<TextField
					label="Username"
					value={username}
					onChange={(e) => setUsername(e.target.value)}
					autoComplete="username"
					required
					fullWidth
					slotProps={{ htmlInput: { minLength: 3, maxLength: 32 } }}
					sx={authFieldSx}
				/>
				<TextField
					label="Email"
					type="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					autoComplete="email"
					required
					fullWidth
					helperText="256 characters at max"
					slotProps={{ htmlInput: { maxLength: 256 } }}
					sx={authFieldSx}
				/>
				<TextField
					label="Password"
					type="password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					autoComplete="new-password"
					required
					fullWidth
					helperText="At least 8 characters"
					slotProps={{ htmlInput: { minLength: 8, maxLength: 100 } }}
					sx={authFieldSx}
				/>
				<TextField
					label="Confirm password"
					type="password"
					value={confirm}
					onChange={(e) => setConfirm(e.target.value)}
					autoComplete="new-password"
					required
					fullWidth
					sx={authFieldSx}
				/>

				<StyledLogButton type="submit" variant="contained" disabled={isSubmitting} sx={{ textTransform: "none", fontSize: "1rem" }}>
					{isSubmitting ? "Creating account..." : "Register"}
				</StyledLogButton>

				<Typography sx={{ textAlign: "center", color: "rgb(200, 200, 200)", fontSize: "1rem" }}>
					Already have an account?{" "}
					<AuthLink to="/login" style={{ color: "#rgb(200, 200, 200)" }}>
						Login
					</AuthLink>
				</Typography>
			</Box>
		</AuthCard>
	);
}

export default RegisterPage;
