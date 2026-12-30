import { ArrowRight, Eye, FileText } from "lucide-react";
import { Link } from "react-router";
import type { DocumentRequest } from "../types/request";
import { StatusBadge } from "./StatusBadge";

function formatDate(value: string): string {
  return new Date(value).toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  });
}

export function RecentRequests({ requests }: { requests: DocumentRequest[] }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>
          <FileText size={20} aria-hidden="true" /> Recent Document Requests
        </h2>
        <Link to="/requests" className="view-all">
          View All <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {requests.length === 0 ? (
        <p className="empty">No document requests yet.</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Resident Name</th>
                <th>Document</th>
                <th>Date Requested</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td>{request.requestNo}</td>
                  <td>{request.resident.fullName}</td>
                  <td>{request.documentType.name}</td>
                  <td>{formatDate(request.requestedAt)}</td>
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
    </section>
  );
}