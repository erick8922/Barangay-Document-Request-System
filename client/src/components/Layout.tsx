import { useState } from "react";
import { Outlet } from "react-router";
import "../styles/layout.css";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

// The frame shared by every page after login
export function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="layout">
      <Sidebar isOpen={isMenuOpen} onNavigate={() => setIsMenuOpen(false)} />
      {isMenuOpen && (
        <button
          className="backdrop"
          aria-label="Close menu"
          onClick={() => setIsMenuOpen(false)}
        />
      )}
      <div className="layout-main">
        <Topbar onMenuClick={() => setIsMenuOpen(true)} />
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}