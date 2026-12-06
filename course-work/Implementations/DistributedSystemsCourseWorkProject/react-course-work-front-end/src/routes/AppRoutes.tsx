import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ProductsPage from "../pages/ProductsPage";
import { MainPagePreview } from "../components/MainPagePreview";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import AdminPage from "../pages/AdminPage";
import { ProtectedRoute } from "../components/ProtectedRoute";
import CartPage from "../pages/CartPage";
import AdminOrdersPage from "../pages/AdminOrderPage";
import AdminLayout from "../layouts/AdminLayout";

function AppRoutes() {
	return (
		<Routes>
			<Route element={<MainLayout />}>
				<Route path="/" element={<MainPagePreview />}></Route>

				<Route
					path="/admin"
					element={
						<ProtectedRoute role="Admin">
							<AdminLayout />
						</ProtectedRoute>
					}
				>
					<Route index element={<Navigate to="/admin/products" replace />} />
					<Route path="products" element={<AdminPage />} />
					<Route path="orders" element={<AdminOrdersPage />} />
				</Route>

				<Route
					path="/cart"
					element={
						<ProtectedRoute>
							<CartPage />
						</ProtectedRoute>
					}
				/>

				<Route path="/category/peripherals/mice" element={<ProductsPage />} />
				<Route path="/category/peripherals/keyboards" element={<ProductsPage />} />
				<Route path="/category/peripherals/headphones" element={<ProductsPage />} />
				<Route path="/category/peripherals/controllers" element={<ProductsPage />} />
				<Route path="/category/peripherals/cameras" element={<ProductsPage />} />
				<Route path="/category/peripherals/microphones" element={<ProductsPage />} />

				<Route path="/category/hardware/boards" element={<ProductsPage />} />
				<Route path="/category/hardware/cpus" element={<ProductsPage />} />
				<Route path="/category/hardware/vcards" element={<ProductsPage />} />
				<Route path="/category/hardware/memory" element={<ProductsPage />} />
				<Route path="/category/hardware/supplies" element={<ProductsPage />} />
				<Route path="/category/hardware/hdrives" element={<ProductsPage />} />
				<Route path="/category/hardware/xdrives" element={<ProductsPage />} />

				<Route path="/category/games" element={<ProductsPage />} />

				<Route path="/login" element={<LoginPage />} />
				<Route path="/register" element={<RegisterPage />} />
			</Route>
		</Routes>
	);
}

export default AppRoutes;
