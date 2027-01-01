import { Eye, FilePlus } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { PaginationBar } from "../components/PaginationBar";
import { StatusBadge } from "../components/StatusBadge";
import { getErrorMessage } from "../services/api";
import { fetchRequests } from "../services/request.service";
import type { RequestList } from "../types/request";
import { formatDateTime } from "../utils";
import "../styles/forms.css";
import "../styles/requests.css";

const filterNames = ["search", "status", "dateFrom", "dateTo"] as const;

export function RequestsPage() {
  // Filters are kept in the URL, so a refresh keeps them
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const search = params.get("search") ?? "";
  const status = params.get("status") ?? "";
  const dateFrom = params.get("dateFrom") ?? "";
  const dateTo = params.get("dateTo") ?? "";

  const [searchText, setSearchText] = useState(search);
  const [data, setData] = useState<RequestList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setData(
        await fetchRequests({
          page,
          search: search || undefined,
          status: status || undefined,
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
        })
      );
    } catch (caught) {
      setData(null);
      setError(getErrorMessage(caught));
    } finally {
      setIsLoading(false);
    }
  }, [page, search, status, dateFrom, dateTo]);

  useEffect(() => {
    void load();
  }, [load]);

  // Changing a filter goes back to page 1
  function setFilter(name: (typeof filterNames)[number] | "page", value: string) {
    const next = new URLSearchParams(params);
    if (name !== "page") next.delete("page");
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next);
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilter("search", searchText.trim());
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Document Requests</h1>
        <Link to="/requests/new" className="button">
          <FilePlus size={18} aria-hidden="true" /> New Request
        </Link>
      </div>

      <form className="toolbar" onSubmit={handleSearch}>
        <input
          type="search"
          placeholder="Search by resident name"
          aria-label="Search by resident name"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => setFilter("status", event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="RELEASED">Released</option>
        </select>
        <label className="date-filter">
          From
          <input
            type="date"
            value={dateFrom}
            onChange={(event) => setFilter("dateFrom", event.target.value)}
          />
        </label>
        <label className="date-filter">
          To
          <input
            type="date"
            value={dateTo}
            onChange={(event) => setFilter("dateTo", event.target.value)}
          />
        </label>
        <button className="button" type="submit">
          Search
        </button>
      </form>

      {error && (
        <div className="alert alert-row" role="alert">
          <span>{error}</span>
          <button className="button" onClick={() => void load()}>
            Reload
          </button>
        </div>
      )}

      <section className="panel">
        {isLoading && <p className="empty">Loading requests...</p>}

        {!isLoading && data && data.items.length === 0 && (
          <p className="empty">No document requests found.</p>
        )}

        {!isLoading && data && data.items.length > 0 && (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Resident</th>
                  <th>Document</th>
                  <th>Date Requested</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((request) => (
                  <tr key={request.id}>
                    <td>{request.requestNo}</td>
                    <td>{request.resident.fullName}</td>
                    <td>{request.documentType.name}</td>
                    <td>{formatDateTime(request.requestedAt)}</td>
                    <td>
                      <StatusBadge status={request.status} />
                    </td>
                    <td>
                      <Link to={`/requests/${request.id}`} className="view-button">
                        <Eye size={16} aria-hidden="true" /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && (
          <PaginationBar
            pagination={data.pagination}
            onPageChange={(next) => setFilter("page", String(next))}
          />
        )}
      </section>
    </>
  );
}