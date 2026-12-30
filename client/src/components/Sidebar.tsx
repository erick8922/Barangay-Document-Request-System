import {
  BarChart3,
  FileText,
  Folder,
  Home,
  Settings,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import { NavLink } from "react-router";
import { useAuth } from "../context/AuthContext";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { to: "/", label: "Dashboard", icon: Home },
  { to: "/residents", label: "Residents", icon: Users },
  { to: "/requests", label: "Document Requests", icon: FileText },
  { to: "/document-types", label: "Document Types", icon: Folder },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/users", label: "User Management", icon: UserCog, adminOnly: true },
  { to: "/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  isOpen: boolean;
  onNavigate: () => void;
}

export function Sidebar({ isOpen, onNavigate }: SidebarProps) {
  const { user } = useAuth();
  const visibleItems = navItems.filter((item) => !item.adminOnly || user?.role === "ADMIN");

  return (
    <aside className={isOpen ? "sidebar sidebar-open" : "sidebar"}>
      <img className="sidebar-logo" src="/images/piso-logo.jpg" alt="Barangay Piso logo" />
      <nav aria-label="Main">
        {visibleItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === "/"} className="nav-link" onClick={onNavigate}>
            <Icon size={20} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}