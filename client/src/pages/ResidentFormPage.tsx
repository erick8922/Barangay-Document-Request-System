import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { FormField } from "../components/FormField";
import { getErrorMessage, getFieldErrors } from "../services/api";
import {
  createResident,
  fetchResident,
  updateResident,
} from "../services/resident.service";
import type { ResidentFormValues } from "../types/resident";
import "../styles/forms.css";

const emptyForm: ResidentFormValues = {
  firstName: "",
  middleName: "",
  lastName: "",
  suffix: "",
  birthDate: "",
  sex: "",
  civilStatus: "",
  purok: "",
  contactNumber: "",
};

type FormErrors = Partial<Record<keyof ResidentFormValues, string>>;

// Client-side validation. The server checks the same rules again.
function validateForm(values: ResidentFormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.firstName.trim()) errors.firstName = "First name is required";
  if (!values.lastName.trim()) errors.lastName = "Last name is required";
  if (!values.birthDate) errors.birthDate = "Birth date is required";
  else if (new Date(values.birthDate) > new Date())
    errors.birthDate = "Birth date cannot be in the future";
  if (!values.sex) errors.sex = "Sex is required";
  if (!values.civilStatus) errors.civilStatus = "Civil status is required";
  if (!values.purok.trim()) errors.purok = "Purok is required";
  const contact = values.contactNumber.trim();
  if (contact && !/^(09|\+639)\d{9}$/.test(contact))
    errors.contactNumber = "Use 09171234567 or +639171234567";
  return errors;
}

// One page for both registering and editing
export function ResidentFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [values, setValues] = useState<ResidentFormValues>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(isEdit);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchResident(id)
      .then((resident) =>
        setValues({
          firstName: resident.firstName,
          middleName: resident.middleName ?? "",
          lastName: resident.lastName,
          suffix: resident.suffix ?? "",
          birthDate: resident.birthDate,
          sex: resident.sex,
          civilStatus: resident.civilStatus,
          purok: resident.purok,
          contactNumber: resident.contactNumber ?? "",
        })
      )
      .catch((caught: unknown) => {
        setServerError(getErrorMessage(caught));
        setLoadFailed(true);
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  // The props every input shares
  function bind(name: keyof ResidentFormValues) {
    return {
      id: name,
      name,
      value: values[name],
      onChange: handleChange,
      "aria-invalid": Boolean(errors[name]),
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    setServerError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    try {
      if (id) await updateResident(id, values);
      else await createResident(values);
      navigate("/residents");
    } catch (caught) {
      // Show the server's messages under their fields
      const fromServer: FormErrors = {};
      for (const { field, message } of getFieldErrors(caught)) {
        fromServer[field as keyof ResidentFormValues] = message;
      }
      setErrors(fromServer);
      setServerError(getErrorMessage(caught));
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <p className="empty">Loading resident...</p>;
  }

  if (loadFailed) {
    return (
      <>
        <p className="alert" role="alert">
          {serverError}
        </p>
        <Link to="/residents">Back to Residents</Link>
      </>
    );
  }

  return (
    <>
      <h1 className="page-title">{isEdit ? "Edit Resident" : "Register Resident"}</h1>
      <p className="page-subtitle">Fields marked * are required.</p>

      <form className="panel form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <p className="alert form-wide" role="alert">
            {serverError}
          </p>
        )}

        <FormField id="firstName" label="First name *" error={errors.firstName}>
          <input {...bind("firstName")} maxLength={50} />
        </FormField>
        <FormField id="middleName" label="Middle name" error={errors.middleName}>
          <input {...bind("middleName")} maxLength={50} />
        </FormField>
        <FormField id="lastName" label="Last name *" error={errors.lastName}>
          <input {...bind("lastName")} maxLength={50} />
        </FormField>
        <FormField id="suffix" label="Suffix" error={errors.suffix}>
          <input {...bind("suffix")} maxLength={10} placeholder="Jr., III" />
        </FormField>
        <FormField id="birthDate" label="Birth date *" error={errors.birthDate}>
          <input {...bind("birthDate")} type="date" />
        </FormField>
        <FormField id="sex" label="Sex *" error={errors.sex}>
          <select {...bind("sex")}>
            <option value="">Select</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
        </FormField>
        <FormField id="civilStatus" label="Civil status *" error={errors.civilStatus}>
          <select {...bind("civilStatus")}>
            <option value="">Select</option>
            <option value="SINGLE">Single</option>
            <option value="MARRIED">Married</option>
            <option value="WIDOWED">Widowed</option>
            <option value="SEPARATED">Separated</option>
          </select>
        </FormField>
        <FormField id="purok" label="Purok *" error={errors.purok}>
          <input {...bind("purok")} maxLength={50} placeholder="Purok 1" />
        </FormField>
        <FormField id="contactNumber" label="Contact number" error={errors.contactNumber}>
          <input {...bind("contactNumber")} maxLength={13} placeholder="09171234567" />
        </FormField>

        <div className="form-actions form-wide">
          <Link to="/residents" className="button button-light">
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