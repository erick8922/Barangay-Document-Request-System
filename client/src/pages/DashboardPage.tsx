import { CheckCircle2, Clock, FileText, Gift } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { QuickActions } from "../components/QuickActions";
import { RecentRequests } from "../components/RecentRequests";
import { StatCard } from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import { fetchDashboard } from "../services/dashboard.service";
import type { DashboardData } from "../types/request";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await fetchDashboard());
    } catch (caught) {
      setError(getErrorMessage(caught));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <h1 className="page-title">
        {greeting()}, {user?.fullName}
      </h1>
      <p className="page-subtitle">
        Here's what's happening with your document requests today.
      </p>

      {error && (
        <div className="alert alert-row" role="alert">
          <span>{error}</span>
          <button className="button" onClick={() => void load()}>
            Try again
          </button>
        </div>
      )}

      {!data && !error && <p className="empty">Loading dashboard...</p>}

      {data && (
        <>
          <div className="stats">
            <StatCard label="Total Requests" value={data.counts.total} icon={FileText} />
            <StatCard label="Pending" value={data.counts.pending} icon={Clock} tone="gold" />
            <StatCard label="Approved" value={data.counts.approved} icon={CheckCircle2} />
            <StatCard label="Released" value={data.counts.released} icon={Gift} />
          </div>
          <div className="dashboard-grid">
            <RecentRequests requests={data.recentRequests} />
            <QuickActions />
          </div>
        </>
      )}
    </>
  );
}