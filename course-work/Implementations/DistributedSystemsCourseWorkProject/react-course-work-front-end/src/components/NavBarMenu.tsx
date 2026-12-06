import { Badge, Box, Button, IconButton } from "@mui/material";
import type { PathProps } from "./NavbarButton";
import NavbarButton from "./NavbarButton";
import { useLocation, useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useAuth } from "../context/AuthContext";
import { AuthButton, NavBarGamesButton, ProfileNameText, NavBarAdminPanelButton } from "./styled/StyledComponents";
import { useCart } from "../context/CartContext";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

export interface NavMenuProps {
	firstArray: PathProps[];
	secondArray: PathProps[];
}

function NavBarMenu(props: NavMenuProps) {
	const navigate = useNavigate();
	const location = useLocation();
	const { user, isLoading, logout } = useAuth();
	const { count } = useCart();

	const handleLogout = async () => {
		await logout();
		navigate("/");
	};

	return (
		<>
			<Box sx={{ display: "flex", alignItems: "center", width: "100%", position: "relative", height: "100%" }}>
				{location.pathname !== "/" && (
					<Box
						sx={{
							position: "absolute",
							left: "100px",
							display: "flex",
							alignItems: "center",
						}}
					>
						<Button
							variant="outlined"
							onClick={() => navigate(-1)}
							sx={{
								height: 60,
								width: 60,
								minWidth: 0,
								padding: 0,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								color: "rgb(200, 200, 200)",
								borderColor: "rgb(50, 50, 50)",
								backgroundColor: "rgb(10, 10, 10)",
								"&:hover": { borderColor: "rgb(90, 90, 90)" },
								"&.Mui-focused": { borderColor: "rgb(50, 50, 50)" },
							}}
						>
							<ArrowBackIcon sx={{ fontSize: "2.5rem" }} />
						</Button>
					</Box>
				)}

				<Box
					sx={{
						position: "absolute",
						left: "50%",
						transform: "translateX(-50%)",
						display: "flex",
						gap: 2,
						alignItems: "center",
					}}
				>
					<NavbarButton values={props.firstArray} title="Peripherals" />
					<NavbarButton values={props.secondArray} title="Hardware" />
					<NavBarGamesButton
						variant="outlined"
						onClick={() => {
							navigate("category/games");
						}}
					>
						Games
					</NavBarGamesButton>
					{user?.role === "Admin" && (
						<NavBarAdminPanelButton variant="outlined" onClick={() => navigate("/admin")}>
							Admin
						</NavBarAdminPanelButton>
					)}
				</Box>

				<Box sx={{ position: "absolute", right: "48px", display: "flex", alignItems: "center", gap: 2 }}>
					{!isLoading && (
						<Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
							{user ? (
								<>
									<IconButton aria-label="Cart" onClick={() => navigate("/cart")} sx={{ color: "rgb(200, 200, 200)" }}>
										<Badge
											badgeContent={count}
											max={99}
											sx={{
												"& .MuiBadge-badge": {
													backgroundColor: "rgb(200, 200, 200)",
													color: "rgb(20, 20, 20)",
													fontWeight: 700,
												},
											}}
										>
											<ShoppingCartIcon />
										</Badge>
									</IconButton>
									<ProfileNameText>{user.username}</ProfileNameText>
									<AuthButton variant="outlined" onClick={handleLogout}>
										Logout
									</AuthButton>
								</>
							) : (
								<>
									<AuthButton variant="outlined" onClick={() => navigate("/login")}>
										Login
									</AuthButton>
									<AuthButton variant="outlined" onClick={() => navigate("/register")}>
										Register
									</AuthButton>
								</>
							)}
						</Box>
					)}
				</Box>
			</Box>
		</>
	);
}

export default NavBarMenu;
