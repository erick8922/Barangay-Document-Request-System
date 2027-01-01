import { useState, type FormEvent } from "react";

interface RejectDialogProps {
  requestNo: string;
  isBusy: boolean;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}

export function RejectDialog({ requestNo, isBusy, onConfirm, onCancel }: RejectDialogProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reason.trim().length < 5) {
      setError("Please give a reason of at least 5 characters");
      return;
    }
    onConfirm(reason.trim());
  }

  return (
    <div className="dialog-overlay">
      <form className="dialog" role="dialog" aria-modal="true" onSubmit={handleSubmit}>
        <h2>Reject {requestNo}</h2>
        <div className="field">
          <label htmlFor="reason">Reason for rejection</label>
          <textarea
            id="reason"
            rows={3}
            maxLength={191}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            autoFocus
          />
          {error && <p className="field-error">{error}</p>}
        </div>
        <div className="form-actions dialog-actions">
          <button
            type="button"
            className="button button-light"
            onClick={onCancel}
            disabled={isBusy}
          >
            Cancel
          </button>
          <button type="submit" className="button button-danger" disabled={isBusy}>
            {isBusy ? "Saving..." : "Reject"}
          </button>
        </div>
      </form>
    </div>
  );
}