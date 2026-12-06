import { AppBar, Box, CssBaseline, GlobalStyles, Toolbar } from "@mui/material";
import { Outlet } from "react-router-dom";
import type { PathProps } from "../components/NavbarButton";
import NavBarMenu from "../components/NavBarMenu";
import SidebarLayout from "./SidebarLayout";

function MainLayout() {
	const peripherals = "category/peripherals";
	const hardware = "category/hardware";

	const peripheralsArray: PathProps[] = [
		{ name: "Mice", path: `${peripherals}/mice` },
		{ name: "Keyboards", path: `${peripherals}/keyboards` },
		{ name: "Headphones", path: `${peripherals}/headphones` },
		{ name: "Controllers", path: `${peripherals}/controllers` },
		{ name: "Web cameras", path: `${peripherals}/cameras` },
		{ name: "Microphones", path: `${peripherals}/microphones` },
	];

	const hardwareArray: PathProps[] = [
		{ name: "Motherboards", path: `${hardware}/boards` },
		{ name: "Processors", path: `${hardware}/cpus` },
		{ name: "Video cards", path: `${hardware}/vcards` },
		{ name: "Memory", path: `${hardware}/memory` },
		{ name: "Power supplies", path: `${hardware}/supplies` },
		{ name: "Hard drives", path: `${hardware}/hdrives` },
		{ name: "External drives", path: `${hardware}/xdrives` },
	];

	return (
		<Box>
			<CssBaseline enableColorScheme />
			<GlobalStyles
				styles={{
					html: {
						backgroundColor: "rgb(15, 15, 15)",
						colorScheme: "dark",
					},
					body: {
						backgroundColor: "rgb(15, 15, 15)",
						userSelect: "none",
						WebkitUserSelect: "none",
					},
					"input, textarea, [contenteditable='true']": {
						userSelect: "text",
						WebkitUserSelect: "text",
					},
					img: {
						WebkitUserDrag: "none",
					},
					"*": {
						scrollbarWidth: "auto",
						scrollbarColor: "rgb(60, 60, 60) rgb(15, 15, 15)",
					},
					"*::-webkit-scrollbar": { width: "16px", height: "16px" },
					"*::-webkit-scrollbar-track": { background: "rgb(15, 15, 15)" },
					"*::-webkit-scrollbar-thumb": {
						background: "rgb(60, 60, 60)",
						borderRadius: "8px",
						border: "3px solid rgb(15, 15, 15)",
					},
					"*::-webkit-scrollbar-thumb:hover": { background: "rgb(90, 90, 90)" },
				}}
			/>
			<AppBar sx={{ backgroundColor: "rgb(10, 10, 10)", height: "5rem", borderBottom: "4px solid rgb(20, 20, 20)" }}>
				<Toolbar
					disableGutters
					sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", minHeight: "0 !important" }}
				>
					<NavBarMenu firstArray={peripheralsArray} secondArray={hardwareArray}></NavBarMenu>
				</Toolbar>
			</AppBar>
			<Box sx={{ display: "flex", flexDirection: "row", flexGrow: 1, mt: "5rem" }}>
				<SidebarLayout />
				<Box
					sx={{
						paddingRight: "16px",
						paddingLeft: "16px",
						flexGrow: 1,
						width: "100%",
						backgroundColor: "rgb(15, 15, 15)",
						minHeight: "calc(100vh - 5rem)",
					}}
				>
					<Outlet />
				</Box>
			</Box>
		</Box>
	);
}

export default MainLayout;
