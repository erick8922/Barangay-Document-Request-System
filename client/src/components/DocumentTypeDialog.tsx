import { useState, type FormEvent } from "react";
import { getErrorMessage, getFieldErrors } from "../services/api";
import {
  createDocumentType,
  updateDocumentType,
} from "../services/documentType.service";
import type { DocumentType } from "../types/documentType";
import { FormField } from "./FormField";

interface DocumentTypeDialogProps {
  documentType: DocumentType | null; // null means we are adding a new one
  onSaved: () => void;
  onCancel: () => void;
}

interface FormErrors {
  name?: string;
  description?: string;
  fee?: string;
}

export function DocumentTypeDialog(props: DocumentTypeDialogProps) {
  const { documentType, onSaved, onCancel } = props;
  const [name, setName] = useState(documentType?.name ?? "");
  const [description, setDescription] = useState(documentType?.description ?? "");
  const [fee, setFee] = useState(String(documentType?.fee ?? 0));
  const [isActive, setIsActive] = useState(documentType?.isActive ?? true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    if (name.trim().length < 3) nextErrors.name = "Name must be at least 3 characters";
    if (fee.trim() === "" || Number(fee) < 0) nextErrors.fee = "Enter a fee of 0 or more";
    setErrors(nextErrors);
    setServerError("");
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    const body = { name, description, fee: Number(fee), isActive };
    try {
      if (documentType) await updateDocumentType(documentType.id, body);
      else await createDocumentType(body);
      onSaved();
    } catch (caught) {
      const fromServer: FormErrors = {};
      for (const { field, message } of getFieldErrors(caught)) {
        fromServer[field as keyof FormErrors] = message;
      }
      setErrors(fromServer);
      setServerError(getErrorMessage(caught));
      setIsSaving(false);
    }
  }

  return (
    <div className="dialog-overlay">
      <form
        className="dialog dialog-stack"
        role="dialog"
        aria-modal="true"
        onSubmit={handleSubmit}
        noValidate
      >
        <h2>{documentType ? "Edit Document Type" : "Add Document Type"}</h2>
        {serverError && (
          <p className="alert" role="alert">
            {serverError}
          </p>
        )}
        <FormField id="name" label="Name *" error={errors.name}>
          <input
            id="name"
            value={name}
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            autoFocus
          />
        </FormField>
        <FormField id="description" label="Description" error={errors.description}>
          <textarea
            id="description"
            rows={2}
            maxLength={191}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </FormField>
        <FormField id="fee" label="Fee (₱) *" error={errors.fee}>
          <input
            id="fee"
            type="number"
            min="0"
            step="0.01"
            value={fee}
            onChange={(event) => setFee(event.target.value)}
          />
        </FormField>
        <label className="check">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
          />
          Active (can be requested)
        </label>
        <div className="form-actions">
          <button type="button" className="button button-light" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="button" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}