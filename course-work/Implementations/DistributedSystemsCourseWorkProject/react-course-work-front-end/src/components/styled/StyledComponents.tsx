import { styled, type SxProps } from "@mui/material/styles";
import { CircularProgress, Box, Typography, ToggleButton, Button } from "@mui/material";
import { Link } from "react-router-dom";

interface OutletMainMessageProps {
	textColor?: string;
}

export const authFieldSx: SxProps = {
	"& .MuiInputBase-input": { color: "rgb(200, 200, 200)" },
	"& .MuiInputLabel-root": { color: "rgb(200, 200, 200)" },
	"& .MuiInputLabel-root.Mui-focused": { color: "rgb(150, 150, 150)" },
	"& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": { borderColor: "rgb(60, 60, 60)" },
	"& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgb(100, 100, 100)" },
	"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "rgb(40, 40, 40)" },
	"& .MuiFormHelperText-root": {
		color: "rgb(200, 200, 200)",
		fontSize: "0.9rem",
	},
};

export const StyledLogButton = styled(Button)(() => ({
	textTransform: "none",
	fontSize: "1rem",
	backgroundColor: "rgb(60, 60, 60)",
	border: "1px solid rgb(100, 100, 100)",
}));

export const ProfileNameText = styled(Typography)(() => ({
	color: "rgb(200, 200, 200)",
	fontSize: "1.5rem",
	fontWeight: 600,
	letterSpacing: 1,
	display: "flex",
	alignItems: "center",
	lineHeight: 1,
}));

export const NavBarGamesButton = styled(Button)(() => ({
	height: 60,
	width: 150,
	fontSize: "1.5rem",
	fontWeight: 300,
	color: "rgb(200, 200, 200)",
	borderColor: "rgb(50, 50, 50)",
	backgroundColor: "rgb(10, 10, 10)",
	textTransform: "none",
	"&:hover": { borderColor: "rgb(90, 90, 90)" },
	"&.Mui-focused": { borderColor: "rgb(50, 50, 50)" },
}));

export const NavBarAdminPanelButton = styled(Button)(() => ({
	height: 60,
	width: 150,
	fontSize: "1.5rem",
	fontWeight: 300,
	color: "rgb(150, 200, 150)",
	borderColor: "rgb(50, 50, 50)",
	backgroundColor: "rgb(10, 10, 10)",
	textTransform: "none",
	"&:hover": { borderColor: "rgb(90, 90, 90)" },
	"&.Mui-focused": { borderColor: "rgb(50, 50, 50)" },
}));

export const AuthLink = styled(Link)(() => ({
	border: "1px solid (200, 200, 200)",
	color: "rgb(200, 200, 200)",
	textDecorationColor: "rgb(120, 120, 120)",
	"&:visited": { color: "rgb(200, 200, 200)" },
	"&:hover": { color: "rgb(255, 255, 255)" },
	"&:active": { color: "rgb(200, 200, 200)" },
}));

export const AuthButton = styled(Button)(() => ({
	height: 40,
	width: 120,
	fontSize: "1.25rem",
	color: "rgb(200, 200, 200)",
	borderColor: "rgb(50, 50, 50)",
	backgroundColor: "rgb(10, 10, 10)",
	textTransform: "none",
	"&:hover": { borderColor: "rgb(90, 90, 90)" },
}));

export const SidebarBox = styled(Box)(() => ({
	width: "280px",
	height: "calc(100vh - 5rem)",
	backgroundColor: "rgb(10, 10, 10)",
	borderRight: "4px solid rgb(20, 20, 20)",
	padding: "0 16px 16px",
	display: "flex",
	flexDirection: "column",
	gap: "8px",
	position: "sticky",
	top: "5rem",
	flexShrink: 0,
}));

export const SidebarHeading = styled(Typography)(() => ({
	color: "rgb(200, 200, 200)",
	fontSize: "1.25rem",
	letterSpacing: 3,
	fontWeight: 600,
	textTransform: "uppercase",
	display: "flex",
	justifyContent: "center",
	padding: "16px",
	alignItems: "center",
	borderBottom: "3px solid rgb(20, 20, 20)",
}));

export const OutletMainMessage = styled(Typography, {
	shouldForwardProp: (prop) => prop !== "textColor",
})<OutletMainMessageProps>(({ textColor }) => ({
	color: textColor ?? "rgb(200, 200, 200)",
	fontSize: "1.25rem",
	letterSpacing: 1,
	fontWeight: 600,
	display: "flex",
	justifyContent: "center",
	alignItems: "center",
	marginTop: "24px",
}));

export const SidebarSubFilterContainer = styled(Box)(() => ({
	border: "1px solid rgb(50, 50, 50)",
	borderRadius: 2,
	padding: "16px",
	display: "flex",
	flexDirection: "column",
	gap: "10px",
	minHeight: "120px",
}));

export const SidebarSubFilterHeading = styled(Typography)(() => ({
	color: "rgb(200, 200, 200)",
	fontSize: "1rem",
	fontWeight: 600,
	textTransform: "uppercase",
	letterSpacing: 1,
	marginBottom: "8px",
}));

export const SidebarButtonBoxStyle = styled(Box)(() => ({
	display: "flex",
	flexWrap: "wrap",
	gap: "8px",
	alignItems: "flex-start",
	alignContent: "flex-start",
}));

export const SidebarButton = styled(ToggleButton)(() => ({
	color: "rgb(200, 200, 200)",
	backgroundColor: "transparent",
	border: "1px solid rgb(70, 70, 70)",
	borderRadius: "4px",
	textTransform: "none",
	padding: "6px 12px",
	fontSize: "1em",
	width: "100px",
	whiteSpace: "normal",
	wordBreak: "break-word",
	lineHeight: 1.2,
	"&:hover": {
		backgroundColor: "rgba(255, 255, 255, 0.05)",
		borderColor: "rgb(100, 100, 100)",
	},
	"&.Mui-selected": {
		backgroundColor: "rgb(50, 50, 50)",
		color: "white",
		borderColor: "rgb(100, 100, 100)",
		"&:hover": {
			backgroundColor: "rgb(60, 60, 60)",
		},
	},
}));

export const LoaderCenterContainer = styled(Box)(() => ({
	display: "flex",
	justifyContent: "center",
	alignItems: "center",
	minHeight: "40px",
}));

export const SidebarMessage = styled(Typography)(() => ({
	color: "gray",
	textAlign: "center",
	fontSize: "1rem",
}));

export const StyledProgress = styled(CircularProgress)(() => ({
	color: "rgba(180, 180, 180, 1)",
	"& .MuiCircularProgress-track": {
		stroke: "#21262d",
	},
	"& .MuiCircularProgress-circle": {
		strokeLinecap: "round",
	},
}));
