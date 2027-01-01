interface ConfirmDialogProps {
  title: string;
  message: string;
  isBusy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

// Asks the user before something is deleted
export function ConfirmDialog(props: ConfirmDialogProps) {
  const { title, message, isBusy, onConfirm, onCancel } = props;

  return (
    <div className="dialog-overlay">
      <div className="dialog" role="alertdialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="form-actions">
          <button className="button button-light" onClick={onCancel} disabled={isBusy} autoFocus>
            Cancel
          </button>
          <button className="button button-danger" onClick={onConfirm} disabled={isBusy}>
            {isBusy ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}