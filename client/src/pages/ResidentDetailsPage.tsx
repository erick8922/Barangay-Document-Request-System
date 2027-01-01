import { Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getErrorMessage } from "../services/api";
import { fetchResident } from "../services/resident.service";
import type { Resident } from "../types/resident";
import "../styles/forms.css";

export function ResidentDetailsPage() {
  const { id = "" } = useParams();
  const [resident, setResident] = useState<Resident | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchResident(id)
      .then(setResident)
      .catch((caught: unknown) => setError(getErrorMessage(caught)));
  }, [id]);

  if (error) {
    return (
      <>
        <p className="alert" role="alert">
          {error}
        </p>
        <Link to="/residents">Back to Residents</Link>
      </>
    );
  }

  if (!resident) {
    return <p className="empty">Loading resident...</p>;
  }

  const details: [string, string][] = [
    ["First name", resident.firstName],
    ["Middle name", resident.middleName ?? "—"],
    ["Last name", resident.lastName],
    ["Suffix", resident.suffix ?? "—"],
    ["Birth date", resident.birthDate],
    ["Sex", resident.sex],
    ["Civil status", resident.civilStatus],
    ["Purok", resident.purok],
    ["Contact number", resident.contactNumber ?? "—"],
  ];

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Resident Information</h1>
        <Link to={`/residents/${resident.id}/edit`} className="button">
          <Pencil size={18} aria-hidden="true" /> Edit
        </Link>
      </div>

      <dl className="panel details">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <Link to="/residents">Back to Residents</Link>
    </>
  );
}