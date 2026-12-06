import { Box, Drawer, List, ListItem, ListItemButton } from "@mui/material";
import { useNavigate } from "react-router";
import { getRole, isAdmin } from "../services/auth";

function SideBar() {
    const navigate = useNavigate();
    const admin = isAdmin(getRole());
    return (
        <Box sx={{

        }}>
            <List sx={{
            }}>
                <ListItemButton onClick={() => navigate("/home")}>
                    Home
                </ListItemButton>
                <ListItemButton onClick={() => navigate("/rooms")}>
                    Rooms
                </ListItemButton>

                <ListItemButton onClick={() => navigate("/bookings")}>
                    Bookings
                </ListItemButton>
                {admin && (
                    <ListItemButton onClick={() => navigate("/users")}>
                        Users
                    </ListItemButton>
                )}
                {admin && (
                    <ListItemButton onClick={() => navigate("/series")}>
                        Series
                    </ListItemButton>
                )}
            </List>
        </Box>

    );
}

export default SideBar;