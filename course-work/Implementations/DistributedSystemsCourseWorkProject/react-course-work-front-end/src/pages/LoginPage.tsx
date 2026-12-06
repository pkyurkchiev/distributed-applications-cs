import { useState, type FormEvent } from "react";
import { Alert, Box, TextField, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthCard } from "../components/AuthCard";
import { StyledLogButton, AuthLink, authFieldSx } from "../components/styled/StyledComponents";

function LoginPage() {
	const { login } = useAuth();
	const navigate = useNavigate();

	const [loginValue, setLoginValue] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleSubmit = async (e: FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);
		setError(null);

		const result = await login(loginValue, password);

		setIsSubmitting(false);
		if (result) setError(result);
		else navigate("/");
	};

	return (
		<AuthCard title="Login">
			<Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
				{error && (
					<Alert
						severity="error"
						sx={{
							width: "fit-content",
							backgroundColor: "rgb(20, 20, 20)",
							fontSize: "1.5rem",
							alignItems: "center",
							"& .MuiAlert-icon": {
								fontSize: "3rem",
								marginRight: "16px",
							},
						}}
					>
						{error}
					</Alert>
				)}

				<TextField
					label="Username or email"
					value={loginValue}
					onChange={(e) => setLoginValue(e.target.value)}
					autoComplete="username"
					required
					fullWidth
					sx={authFieldSx}
				/>
				<TextField
					label="Password"
					type="password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					autoComplete="current-password"
					required
					fullWidth
					sx={authFieldSx}
				/>

				<StyledLogButton type="submit" variant="contained" disabled={isSubmitting}>
					{isSubmitting ? "Logging in..." : "Login"}
				</StyledLogButton>

				<Typography sx={{ textAlign: "center", color: "rgb(200, 200, 200)", fontSize: "1rem" }}>
					No account?{" "}
					<AuthLink to="/register" style={{ color: "rgb(200, 200, 200)" }}>
						Register
					</AuthLink>
				</Typography>
			</Box>
		</AuthCard>
	);
}

export default LoginPage;
