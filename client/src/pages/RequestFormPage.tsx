import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { FormField } from "../components/FormField";
import { getErrorMessage, getFieldErrors } from "../services/api";
import {
  createRequest,
  fetchActiveDocumentTypes,
  fetchRequest,
  updateRequest,
} from "../services/request.service";
import { fetchResidents } from "../services/resident.service";
import type { DocumentTypeOption, RequestFormValues } from "../types/request";
import "../styles/forms.css";
import "../styles/requests.css";

interface ResidentOption {
  id: number;
  name: string;
}

type FormErrors = Partial<Record<keyof RequestFormValues, string>>;

function validateForm(values: RequestFormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.residentId) errors.residentId = "Please select a resident";
  if (!values.documentTypeId) errors.documentTypeId = "Please select a document";
  if (values.purpose.trim().length < 5)
    errors.purpose = "Purpose must be at least 5 characters";
  return errors;
}

// One page for both creating and editing a request
export function RequestFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState<RequestFormValues>({
    residentId: "",
    documentTypeId: "",
    purpose: "",
  });
  const [residentSearch, setResidentSearch] = useState("");
  const [residents, setResidents] = useState<ResidentOption[]>([]);
  const [selected, setSelected] = useState<ResidentOption | null>(null);
  const [documentTypes, setDocumentTypes] = useState<DocumentTypeOption[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load the document types, and the request when editing
  useEffect(() => {
    Promise.all([fetchActiveDocumentTypes(), id ? fetchRequest(id) : null])
      .then(([types, request]) => {
        setDocumentTypes(types);
        if (request) {
          setSelected({ id: request.resident.id, name: request.resident.fullName });
          setValues({
            residentId: String(request.resident.id),
            documentTypeId: String(request.documentType.id),
            purpose: request.purpose,
          });
        }
      })
      .catch((caught: unknown) => {
        setServerError(getErrorMessage(caught));
        setLoadFailed(true);
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  // Search residents in the database. Waits until the user stops typing.
  useEffect(() => {
    let isCurrent = true;
    const timer = setTimeout(() => {
      fetchResidents({ page: 1, search: residentSearch.trim() || undefined })
        .then((list) => {
          if (!isCurrent) return;
          setResidents(
            list.items.map((resident) => ({
              id: resident.id,
              name: `${resident.lastName}, ${resident.firstName} (${resident.birthDate})`,
            }))
          );
        })
        .catch((caught: unknown) => setServerError(getErrorMessage(caught)));
    }, 300);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [residentSearch]);

  // The chosen resident stays in the list even if the search no longer matches
  const residentOptions =
    selected && !residents.some((resident) => resident.id === selected.id)
      ? [selected, ...residents]
      : residents;

  function setValue(name: keyof RequestFormValues, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    setServerError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    try {
      const saved = id ? await updateRequest(id, values) : await createRequest(values);
      navigate(`/requests/${saved.id}`);
    } catch (caught) {
      const fromServer: FormErrors = {};
      for (const { field, message } of getFieldErrors(caught)) {
        fromServer[field as keyof RequestFormValues] = message;
      }
      setErrors(fromServer);
      setServerError(getErrorMessage(caught));
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <p className="empty">Loading form...</p>;
  }

  if (loadFailed) {
    return (
      <>
        <p className="alert" role="alert">
          {serverError}
        </p>
        <Link to="/requests">Back to Requests</Link>
      </>
    );
  }

  return (
    <>
      <h1 className="page-title">{id ? "Edit Request" : "New Document Request"}</h1>
      <p className="page-subtitle">
        Resident not listed? <Link to="/residents/new">Register the resident</Link> first.
      </p>

      <form className="panel form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <p className="alert form-wide" role="alert">
            {serverError}
          </p>
        )}

        <FormField id="residentSearch" label="Find resident">
          <input
            id="residentSearch"
            type="search"
            placeholder="Type a name"
            value={residentSearch}
            onChange={(event) => setResidentSearch(event.target.value)}
          />
        </FormField>
        <FormField id="residentId" label="Resident *" error={errors.residentId}>
          <select
            id="residentId"
            value={values.residentId}
            aria-invalid={Boolean(errors.residentId)}
            onChange={(event) => {
              setValue("residentId", event.target.value);
              setSelected(
                residentOptions.find((r) => String(r.id) === event.target.value) ?? null
              );
            }}
          >
            <option value="">Select a resident</option>
            {residentOptions.map((resident) => (
              <option key={resident.id} value={resident.id}>
                {resident.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="documentTypeId" label="Document *" error={errors.documentTypeId}>
          <select
            id="documentTypeId"
            value={values.documentTypeId}
            aria-invalid={Boolean(errors.documentTypeId)}
            onChange={(event) => setValue("documentTypeId", event.target.value)}
          >
            <option value="">Select a document</option>
            {documentTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name} (₱{type.fee.toFixed(2)})
              </option>
            ))}
          </select>
        </FormField>
        <div className="form-wide">
          <FormField id="purpose" label="Purpose *" error={errors.purpose}>
            <textarea
              id="purpose"
              rows={3}
              maxLength={191}
              value={values.purpose}
              aria-invalid={Boolean(errors.purpose)}
              onChange={(event) => setValue("purpose", event.target.value)}
            />
          </FormField>
        </div>

        <div className="form-actions form-wide">
          <Link to="/requests" className="button button-light">
            Cancel
          </Link>
          <button className="button" type="submit" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </>
  );
}