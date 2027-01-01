import { CheckCircle2, Gift, Pencil, Trash2, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { RejectDialog } from "../components/RejectDialog";
import { StatusBadge } from "../components/StatusBadge";
import { getErrorMessage } from "../services/api";
import {
  changeRequestStatus,
  deleteRequest,
  fetchRequest,
} from "../services/request.service";
import type { DocumentRequest, StatusChange } from "../types/request";
import { formatDateTime } from "../utils";
import "../styles/forms.css";
import "../styles/requests.css";

export function RequestDetailsPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState<DocumentRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [dialog, setDialog] = useState<"reject" | "delete" | null>(null);

  const load = useCallback(async () => {
    try {
      setRequest(await fetchRequest(id));
    } catch (caught) {
      setError(getErrorMessage(caught));
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function updateStatus(change: StatusChange) {
    if (!request) return;
    setIsBusy(true);
    setError(null);
    try {
      setRequest(await changeRequestStatus(request.id, change));
    } catch (caught) {
      setError(getErrorMessage(caught));
      await load(); // someone else may have changed it
    } finally {
      setIsBusy(false);
      setDialog(null);
    }
  }

  async function handleDelete() {
    if (!request) return;
    setIsBusy(true);
    try {
      await deleteRequest(request.id);
      navigate("/requests");
    } catch (caught) {
      setError(getErrorMessage(caught));
      setIsBusy(false);
      setDialog(null);
    }
  }

  if (!request) {
    return error ? (
      <>
        <p className="alert" role="alert">
          {error}
        </p>
        <Link to="/requests">Back to Requests</Link>
      </>
    ) : (
      <p className="empty">Loading request...</p>
    );
  }

  const details: [string, string][] = [
    ["Resident", request.resident.fullName],
    ["Document", request.documentType.name],
    ["Fee", `₱${request.documentType.fee.toFixed(2)}`],
    ["Purpose", request.purpose],
    ["Date requested", formatDateTime(request.requestedAt)],
    ["Date approved", formatDateTime(request.approvedAt)],
    ["Date released", formatDateTime(request.releasedAt)],
  ];
  if (request.rejectionReason) {
    details.push(["Reason for rejection", request.rejectionReason]);
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">{request.requestNo}</h1>
        <StatusBadge status={request.status} />
      </div>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      <dl className="panel details">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {/* Only the actions allowed for the current status are shown */}
      <div className="button-row">
        {request.status === "PENDING" && (
          <>
            <button
              className="button"
              disabled={isBusy}
              onClick={() => void updateStatus({ status: "APPROVED" })}
            >
              <CheckCircle2 size={18} aria-hidden="true" /> Approve
            </button>
            <button className="button button-danger" onClick={() => setDialog("reject")}>
              <XCircle size={18} aria-hidden="true" /> Reject
            </button>
            <Link to={`/requests/${request.id}/edit`} className="button button-light">
              <Pencil size={18} aria-hidden="true" /> Edit
            </Link>
            <button className="button button-light" onClick={() => setDialog("delete")}>
              <Trash2 size={18} aria-hidden="true" /> Delete
            </button>
          </>
        )}
        {request.status === "APPROVED" && (
          <button
            className="button"
            disabled={isBusy}
            onClick={() => void updateStatus({ status: "RELEASED" })}
          >
            <Gift size={18} aria-hidden="true" /> Mark as Released
          </button>
        )}
      </div>

      <Link to="/requests">Back to Requests</Link>

      {dialog === "reject" && (
        <RejectDialog
          requestNo={request.requestNo}
          isBusy={isBusy}
          onConfirm={(reason) =>
            void updateStatus({ status: "REJECTED", rejectionReason: reason })
          }
          onCancel={() => setDialog(null)}
        />
      )}
      {dialog === "delete" && (
        <ConfirmDialog
          title="Delete request?"
          message={`${request.requestNo} will be permanently deleted.`}
          isBusy={isBusy}
          onConfirm={() => void handleDelete()}
          onCancel={() => setDialog(null)}
        />
      )}
    </>
  );
}