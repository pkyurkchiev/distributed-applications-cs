import { Box, Typography } from "@mui/material";
import logo from "../assets/notvistech.png";

export function MainPagePreview() {
	return (
		<Box
			sx={{
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				gap: 2,
				pt: 4,
			}}
		>
			<Box component="img" src={logo} alt="notvistech" sx={{ width: "100%", maxWidth: 800, height: "auto" }} />
			<Box
				sx={{
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					textAlign: "center",
					gap: 2,
					py: { xs: 4, md: 6 },
					px: { xs: 2, md: 4 },
					maxWidth: 1000,
					mx: "auto",
					border: "3px solid rgb(40, 40, 40)",
					borderRadius: "8px",
					backgroundColor: "rgb(20, 20, 20)",
				}}
			>
				<Typography
					component="h1"
					sx={{
						fontWeight: "bold",
						fontSize: { xs: "1.6rem", md: "2.2rem" },
						color: "rgb(240, 240, 240)",
					}}
				>
					Welcome to ~visTech
				</Typography>

				<Typography
					sx={{
						fontSize: { xs: "0.95rem", md: "1.05rem" },
						lineHeight: 2,
						color: "rgb(150, 150, 150)",
					}}
				>
					Your one-stop shop for everything a gamer or PC builder needs. Browse mice, keyboards, headsets and controllers for your
					desk, pick the parts for your next build, from processors and video cards to memory and storage, and find the games you
					want to play. We keep our catalog simple and our specs clear, so you can find the right product without digging through
					the details.
				</Typography>
			</Box>
		</Box>
	);
}
