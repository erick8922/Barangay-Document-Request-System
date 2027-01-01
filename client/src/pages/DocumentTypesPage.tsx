import { Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DocumentTypeDialog } from "../components/DocumentTypeDialog";
import { PaginationBar } from "../components/PaginationBar";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import {
  deleteDocumentType,
  fetchDocumentTypes,
} from "../services/documentType.service";
import type { DocumentType, DocumentTypeList } from "../types/documentType";
import "../styles/forms.css";
import "../styles/modules.css";

export function DocumentTypesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN"; // staff can only view

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchText, setSearchText] = useState("");
  const [data, setData] = useState<DocumentTypeList | null>(null);
  const [error, setError] = useState<string | null>(null);
  // undefined: dialog closed, null: adding, object: editing
  const [editing, setEditing] = useState<DocumentType | null | undefined>(undefined);
  const [toDelete, setToDelete] = useState<DocumentType | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await fetchDocumentTypes(page, search));
    } catch (caught) {
      setError(getErrorMessage(caught));
    }
  }, [page, search]);

  useEffect(() => {
    void load();
  }, [load]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchText.trim());
  }

  async function handleDelete() {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      await deleteDocumentType(toDelete.id);
      if (data?.items.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setToDelete(null);
      setIsDeleting(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Document Types</h1>
        {isAdmin && (
          <button className="button" onClick={() => setEditing(null)}>
            <Plus size={18} aria-hidden="true" /> Add Document Type
          </button>
        )}
      </div>

      <form className="toolbar" onSubmit={handleSearch}>
        <input
          type="search"
          placeholder="Search by name"
          aria-label="Search by name"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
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
        {!data && !error && <p className="empty">Loading document types...</p>}
        {data && data.items.length === 0 && (
          <p className="empty">No document types found.</p>
        )}

        {data && data.items.length > 0 && (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Fee</th>
                  <th>Status</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {data.items.map((type) => (
                  <tr key={type.id}>
                    <td>{type.name}</td>
                    <td>{type.description ?? "—"}</td>
                    <td>₱{type.fee.toFixed(2)}</td>
                    <td>
                      <span
                        className={type.isActive ? "badge badge-approved" : "badge badge-rejected"}
                      >
                        {type.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    {isAdmin && (
                      <td>
                        <div className="row-actions">
                          <button
                            className="edit-action"
                            onClick={() => setEditing(type)}
                            aria-label="Edit"
                            title="Edit"
                          >
                            <Pencil size={18} />
                          </button>
                          <button
                            onClick={() => setToDelete(type)}
                            aria-label="Delete"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && <PaginationBar pagination={data.pagination} onPageChange={setPage} />}
      </section>

      {editing !== undefined && (
        <DocumentTypeDialog
          documentType={editing}
          onCancel={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            void load();
          }}
        />
      )}
      {toDelete && (
        <ConfirmDialog
          title="Delete document type?"
          message={`${toDelete.name} will be permanently deleted.`}
          isBusy={isDeleting}
          onConfirm={() => void handleDelete()}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}