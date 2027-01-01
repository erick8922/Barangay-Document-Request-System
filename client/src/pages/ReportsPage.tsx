import { CheckCircle2, Clock, FileText, Gift, Printer, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { StatCard } from "../components/StatCard";
import { getErrorMessage } from "../services/api";
import { fetchReport } from "../services/report.service";
import type { ReportSummary } from "../types/report";
import "../styles/forms.css";
import "../styles/modules.css";

export function ReportsPage() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isRangeWrong = Boolean(dateFrom && dateTo && dateFrom > dateTo);

  const load = useCallback(async () => {
    setError(null);
    setReport(null);
    if (isRangeWrong) {
      setError('The "From" date cannot be later than the "To" date.');
      return;
    }
    try {
      setReport(await fetchReport(dateFrom, dateTo));
    } catch (caught) {
      setError(getErrorMessage(caught));
    }
  }, [dateFrom, dateTo, isRangeWrong]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Reports</h1>
        <button
          className="button no-print"
          onClick={() => window.print()}
          disabled={!report}
        >
          <Printer size={18} aria-hidden="true" /> Print
        </button>
      </div>
      <p className="page-subtitle">
        Period: {dateFrom || "the beginning"} to {dateTo || "today"}
      </p>

      <div className="toolbar no-print">
        <label className="date-range">
          From
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </label>
        <label className="date-range">
          To
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </label>
        <button
          className="button button-light"
          onClick={() => {
            setDateFrom("");
            setDateTo("");
          }}
        >
          Clear
        </button>
      </div>

      {error && (
        <div className="alert alert-row" role="alert">
          <span>{error}</span>
          <button className="button" onClick={() => void load()}>
            Reload
          </button>
        </div>
      )}
      {!report && !error && <p className="empty">Loading report...</p>}

      {report && (
        <>
          <div className="stats">
            <StatCard label="Total Requests" value={report.counts.total} icon={FileText} />
            <StatCard label="Pending" value={report.counts.pending} icon={Clock} tone="gold" />
            <StatCard label="Approved" value={report.counts.approved} icon={CheckCircle2} />
            <StatCard label="Rejected" value={report.counts.rejected} icon={XCircle} />
            <StatCard label="Released" value={report.counts.released} icon={Gift} />
          </div>

          <section className="panel">
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Document Type</th>
                    <th>Number of Requests</th>
                  </tr>
                </thead>
                <tbody>
                  {report.byDocumentType.map((row) => (
                    <tr key={row.documentTypeId}>
                      <td>{row.name}</td>
                      <td>{row.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}