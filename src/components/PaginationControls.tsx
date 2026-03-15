type PaginationData = {
  page: number;
  totalPages: number;
  totalItems: number;
};

type PaginationControlsProps = {
  dataset: PaginationData;
  disabled?: boolean;
  onPage: (page: number) => void;
};

export function PaginationControls({ dataset, disabled, onPage }: PaginationControlsProps) {
  const totalPages = Math.max(dataset.totalPages, 1);

  return (
    <div className="pagination">
      <span className="note">
        Page {dataset.page + 1} of {totalPages} · {dataset.totalItems} total items
      </span>
      <div className="controls">
        <button
          className="ghost"
          disabled={disabled || dataset.page <= 0}
          onClick={() => onPage(Math.max(dataset.page - 1, 0))}
          type="button"
        >
          Previous
        </button>
        <button
          className="ghost"
          disabled={disabled || dataset.page + 1 >= totalPages}
          onClick={() => onPage(dataset.page + 1)}
          type="button"
        >
          Next
        </button>
      </div>
    </div>
  );
}
