import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoaderCenterContainer, StyledProgress } from "./styled/StyledComponents";

export function ProtectedRoute({ role, children }: { role?: string; children: ReactNode }) {
	const { user, isLoading } = useAuth();

	if (isLoading) {
		return (
			<LoaderCenterContainer>
				<StyledProgress size={60} thickness={5} enableTrackSlot />
			</LoaderCenterContainer>
		);
	}
	if (!user) return <Navigate to="/login" replace />;
	if (role && user.role !== role) return <Navigate to="/" replace />;

	return <>{children}</>;
}
