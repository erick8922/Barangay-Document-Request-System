import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";

// Pages inside this route are only for logged-in users
export function ProtectedRoute() {
  const { user, isLoading, sessionError, restoreSession } = useAuth();

  if (isLoading) {
    return <p className="status-screen">Loading...</p>;
  }

  if (sessionError) {
    return (
      <div className="status-screen">
        <p role="alert">{sessionError}</p>
        <button className="button" onClick={() => void restoreSession()}>
          Try again
        </button>
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}