import { Eye, Pencil, Trash2, UserPlus } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { PaginationBar } from "../components/PaginationBar";
import { getErrorMessage } from "../services/api";
import { deleteResident, fetchResidents } from "../services/resident.service";
import type { Resident, ResidentList } from "../types/resident";
import "../styles/forms.css";

export function ResidentsPage() {
  // The search, filter and page are kept in the URL, so a refresh keeps them
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const search = params.get("search") ?? "";
  const sex = params.get("sex") ?? "";

  const [searchText, setSearchText] = useState(search);
  const [data, setData] = useState<ResidentList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toDelete, setToDelete] = useState<Resident | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setData(
        await fetchResidents({ page, search: search || undefined, sex: sex || undefined })
      );
    } catch (caught) {
      setData(null);
      setError(getErrorMessage(caught));
    } finally {
      setIsLoading(false);
    }
  }, [page, search, sex]);

  useEffect(() => {
    void load();
  }, [load]);

  function updateParams(next: { page?: number; search?: string; sex?: string }) {
    const merged = { page: 1, search, sex, ...next };
    setParams({
      ...(merged.page > 1 && { page: String(merged.page) }),
      ...(merged.search && { search: merged.search }),
      ...(merged.sex && { sex: merged.sex }),
    });
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateParams({ search: searchText.trim() });
  }

  async function handleDelete() {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      await deleteResident(toDelete.id);
      setToDelete(null);
      // Go back a page if the last record on this page was deleted
      if (data?.items.length === 1 && page > 1) {
        updateParams({ page: page - 1 });
      } else {
        await load();
      }
    } catch (caught) {
      setToDelete(null);
      setError(getErrorMessage(caught));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Residents</h1>
        <Link to="/residents/new" className="button">
          <UserPlus size={18} aria-hidden="true" /> Register Resident
        </Link>
      </div>

      <form className="toolbar" onSubmit={handleSearch}>
        <input
          type="search"
          placeholder="Search by name"
          aria-label="Search by name"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <select
          aria-label="Filter by sex"
          value={sex}
          onChange={(event) => updateParams({ sex: event.target.value })}
        >
          <option value="">All sexes</option>
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
        </select>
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
        {isLoading && <p className="empty">Loading residents...</p>}

        {!isLoading && data && data.items.length === 0 && (
          <p className="empty">No residents found.</p>
        )}

        {!isLoading && data && data.items.length > 0 && (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Birth Date</th>
                  <th>Sex</th>
                  <th>Purok</th>
                  <th>Contact</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((resident) => (
                  <tr key={resident.id}>
                    <td>
                      {resident.lastName}, {resident.firstName} {resident.suffix}
                    </td>
                    <td>{resident.birthDate}</td>
                    <td>{resident.sex === "MALE" ? "Male" : "Female"}</td>
                    <td>{resident.purok}</td>
                    <td>{resident.contactNumber ?? "—"}</td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/residents/${resident.id}`} aria-label="View" title="View">
                          <Eye size={18} />
                        </Link>
                        <Link to={`/residents/${resident.id}/edit`} aria-label="Edit" title="Edit">
                          <Pencil size={18} />
                        </Link>
                        <button
                          onClick={() => setToDelete(resident)}
                          aria-label="Delete"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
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
            onPageChange={(next) => updateParams({ page: next })}
          />
        )}
      </section>

      {toDelete && (
        <ConfirmDialog
          title="Delete resident?"
          message={`${toDelete.firstName} ${toDelete.lastName} will be permanently deleted.`}
          isBusy={isDeleting}
          onConfirm={() => void handleDelete()}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}