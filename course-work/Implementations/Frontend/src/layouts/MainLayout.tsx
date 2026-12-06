import { Outlet } from "react-router";
import { Box } from "@mui/material";

import NavBar from "../components/NavBar";
import SideBar from "../components/SideBar";

const colors = {
    bg: "#0a0e14",
    surface: "#0d1117",
    surfaceAlt: "#161b22",
    border: "#1f2630",
    text: "#e6edf3",
    textMuted: "#8b949e",
    accent: "#1f6feb",
    accentSoft: "#0d419d",
};

function MainAppLayout() {
    return (
        <Box
            sx={{
                display: "flex",
                minHeight: "100vh",
                backgroundColor: colors.bg,
                color: colors.text,
                fontFamily:
                    '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif',
            }}
        >
            {/* Sidebar — full height, fixed column */}
            <Box
                component="aside"
                sx={{
                    width: 240,
                    flexShrink: 0,
                    backgroundColor: colors.surface,
                    borderRight: `1px solid ${colors.border}`,
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <SideBar />
            </Box>

            {/* Right column: nav + main */}
            <Box
                sx={{
                    flexGrow: 1,
                    display: "flex",
                    flexDirection: "column",
                    minWidth: 0,
                }}
            >
                <Box
                    sx={{
                        backgroundColor: colors.surface,
                        borderBottom: `1px solid ${colors.border}`,
                    }}
                >
                    <NavBar />
                </Box>

                <Box
                    component="main"
                    sx={{
                        flexGrow: 1,
                        backgroundColor: colors.bg,
                        p: 4,
                        overflowY: "auto",
                    }}
                >
                    <Outlet />
                </Box>
            </Box>
        </Box>
    );
}

export default MainAppLayout;