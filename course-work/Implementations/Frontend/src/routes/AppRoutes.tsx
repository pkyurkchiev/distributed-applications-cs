import { Navigate, Route, Routes } from "react-router-dom";
import LogIn from "../pages/LogIn";
import HomePage from "../pages/Home";
import RegisterPage from "../pages/Register";
import MainAppLayout from "../layouts/MainLayout";
import VisitorBookingsPage from "../pages/BookingsPage";
import RoomsPage from "../pages/RoomsPage";
import UsersPage from "../pages/UsersPage";
import SeriesPage from "../pages/SeriesPage";

function AppRoutes() {
    return (
        <Routes>

            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LogIn />} />

            <Route element={<MainAppLayout />}>
                <Route path="/series" element={<SeriesPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/rooms" element={<RoomsPage />} />
                <Route path="/bookings" element={<VisitorBookingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
    );
}

export default AppRoutes;