import { Bell, LogOut, Menu, UserRound } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import { fetchDashboard } from "../services/dashboard.service";
import { REQUESTS_CHANGED_EVENT } from "../services/request.service";

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [pending, setPending] = useState(0);

  // The bell shows how many requests are waiting
  const countPending = useCallback(() => {
    fetchDashboard()
      .then((data) => setPending(data.counts.pending))
      .catch(() => setPending(0));
  }, []);

  // Count again on every page change, and after a request is changed
  useEffect(() => {
    countPending();
    window.addEventListener(REQUESTS_CHANGED_EVENT, countPending);
    return () => window.removeEventListener(REQUESTS_CHANGED_EVENT, countPending);
  }, [pathname, countPending]);

  return (
    <header className="topbar">
      <button className="menu-button" onClick={onMenuClick} aria-label="Open menu">
        <Menu size={22} />
      </button>

      <div className="topbar-title">
        <strong>Barangay Document Request System</strong>
        <span>Barangay Piso, Banaybanay, Davao Oriental</span>
      </div>

      <img
        className="topbar-seal"
        src="/images/banaybanay-seal.png"
        alt="Municipality of Banaybanay seal"
      />

      <div className="topbar-actions">
        <Link to="/requests" className="bell" aria-label={`${pending} pending requests`}>
          <Bell size={20} />
          {pending > 0 && <span className="bell-count">{pending}</span>}
        </Link>
        <span className="profile">
          <UserRound size={20} aria-hidden="true" />
          <span className="profile-name">{user?.fullName}</span>
        </span>
        <button className="sign-out" onClick={logout} aria-label="Sign out" title="Sign out">
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
}