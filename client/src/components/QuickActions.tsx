import { ChevronRight, FilePlus, Folder, UserPlus, Zap } from "lucide-react";
import { Link } from "react-router";

export function QuickActions() {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>
          <Zap size={20} aria-hidden="true" /> Quick Actions
        </h2>
      </div>
      <div className="actions">
        <Link to="/requests/new" className="action">
          <FilePlus aria-hidden="true" /> <span>New Document Request</span>
          <ChevronRight aria-hidden="true" />
        </Link>
        <Link to="/residents/new" className="action">
          <UserPlus aria-hidden="true" /> <span>Register Resident</span>
          <ChevronRight aria-hidden="true" />
        </Link>
        <Link to="/document-types" className="action action-gold">
          <Folder aria-hidden="true" /> <span>Manage Documents</span>
          <ChevronRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}