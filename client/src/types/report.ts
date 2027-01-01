export interface ReportSummary {
  dateFrom: string | null;
  dateTo: string | null;
  counts: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    released: number;
  };
  byDocumentType: { documentTypeId: number; name: string; total: number }[];
}