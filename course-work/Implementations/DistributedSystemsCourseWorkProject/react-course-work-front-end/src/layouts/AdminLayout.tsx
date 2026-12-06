import { Box, Button } from "@mui/material";
import { NavLink, Outlet } from "react-router-dom";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import { SidebarBox, SidebarHeading } from "../components/styled/StyledComponents";

const links = [
	{ to: "/admin/products", label: "Products", icon: <Inventory2Icon /> },
	{ to: "/admin/orders", label: "Orders", icon: <ReceiptLongIcon /> },
];

function AdminLayout() {
	return (
		<Box sx={{ display: "flex" }}>
			<SidebarBox>
				<SidebarHeading>Admin</SidebarHeading>
				{links.map((link) => (
					<Button
						key={link.to}
						component={NavLink}
						to={link.to}
						startIcon={link.icon}
						sx={{
							justifyContent: "flex-start",
							textTransform: "none",
							fontSize: "1rem",
							color: "rgb(200, 200, 200)",
							padding: "10px 16px",
							"&:hover": { backgroundColor: "rgba(255, 255, 255, 0.05)" },
							"&.active": { backgroundColor: "rgb(50, 50, 50)", color: "white" },
						}}
					>
						{link.label}
					</Button>
				))}
			</SidebarBox>

			<Box sx={{ flexGrow: 1, minWidth: 0 }}>
				<Outlet />
			</Box>
		</Box>
	);
}

export default AdminLayout;
