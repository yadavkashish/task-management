// components/ProtectedRoute.tsx
import { Navigate, Outlet } from "react-router-dom";

interface Props {
  user: { uid: string; email: string } | null;
}

export default function ProtectedRoute({ user }: Props) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ✅ Pass the user as context to all child routes
  return <Outlet context={user} />;
}