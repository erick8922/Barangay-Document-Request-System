import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

// Temporary page. The dashboard replaces it in the next phase.
export function HomePage() {
  const { user, logout } = useAuth();

  return (
    <div className="status-screen">
      <h1>Welcome, {user?.fullName}</h1>
      <p>You are signed in as {user?.role}.</p>
      <button className="button" onClick={logout}>
        <LogOut size={18} aria-hidden="true" />
        Sign out
      </button>
    </div>
  );
}