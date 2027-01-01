import type { Pagination } from "../types/resident";

interface PaginationBarProps {
  pagination: Pagination;
  onPageChange: (page: number) => void;
}

export function PaginationBar({ pagination, onPageChange }: PaginationBarProps) {
  const { page, total, totalPages } = pagination;

  return (
    <div className="pagination">
      <span>
        Page {page} of {Math.max(totalPages, 1)} ({total} records)
      </span>
      <div>
        <button
          className="button button-light"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <button
          className="button button-light"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}