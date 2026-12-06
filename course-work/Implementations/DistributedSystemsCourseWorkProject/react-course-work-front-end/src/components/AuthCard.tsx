import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
	return (
		<Box sx={{ backgroundColor: "rgb(15, 15, 15)" }}>
			<Box
				sx={{
					position: "fixed",
					inset: 0,
					overflowY: "auto",
					backgroundColor: "rgb(15, 15, 15)",
					display: "flex",
					justifyContent: "center",
					alignItems: "center",
				}}
			>
				<Box
					sx={{
						width: "80%",
						maxWidth: 360,
						p: "32px",
						display: "flex",
						flexDirection: "column",
						gap: 2,
						border: "3px solid rgb(40, 40, 40)",
						borderRadius: "8px",
						backgroundColor: "rgb(20, 20, 20)",
					}}
				>
					<Typography
						component="h1"
						sx={{ fontSize: "1.8rem", fontWeight: "bold", color: "rgb(240, 240, 240)", textAlign: "center" }}
					>
						{title}
					</Typography>
					{children}
				</Box>
			</Box>
		</Box>
	);
}
