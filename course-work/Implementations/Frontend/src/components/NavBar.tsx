import { Box, Button, Typography } from "@mui/material";
import { useNavigate } from "react-router";

const colors = {
    surface: "#0d1117",
    border: "#1f2630",
    text: "#e6edf3",
    textMuted: "#8b949e",
    accent: "#1f6feb",
};

function NavBar() {
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: colors.surface,
                borderBottom: `1px solid ${colors.border}`,
                px: 3,
                py: 1.5,
                color: colors.text,
            }}
        >
            <Typography
                sx={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: colors.text,
                    letterSpacing: "-0.01em",
                }}
            >
                Supply Flow
            </Typography>

            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                }}
            >
                <Typography
                    sx={{ fontSize: 14, color: colors.textMuted }}
                >
                    {localStorage.getItem("userName")}
                </Typography>

                <Button
                    onClick={() => {
                        localStorage.clear();
                        navigate("/home")
                    }}
                    disableRipple
                    sx={{
                        textTransform: "none",
                        fontSize: 14,
                        fontWeight: 500,
                        color: colors.text,
                        backgroundColor: "#21262d",
                        border: `1px solid ${colors.border}`,
                        borderRadius: "6px",
                        px: 2,
                        py: 0.5,
                        minWidth: 0,
                        "&:hover": {
                            backgroundColor: "#30363d",
                            borderColor: "#8b949e",
                        },
                    }}
                >
                    Log out
                </Button>
                <Button
                    onClick={() => { navigate("/login") }}
                    disableRipple
                    sx={{
                        textTransform: "none",
                        fontSize: 14,
                        fontWeight: 500,
                        color: colors.text,
                        backgroundColor: "#21262d",
                        border: `1px solid ${colors.border}`,
                        borderRadius: "6px",
                        px: 2,
                        py: 0.5,
                        minWidth: 0,
                        "&:hover": {
                            backgroundColor: "#30363d",
                            borderColor: "#8b949e",
                        },
                    }}
                >
                    Log in
                </Button>

            </Box>
        </Box>
    );
}

export default NavBar;