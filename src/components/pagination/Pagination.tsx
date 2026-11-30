type PaginationProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

type PageItem = number | "ellipsis";

function buildPages(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: PageItem[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) items.push("ellipsis");
  for (let current = start; current <= end; current += 1) items.push(current);
  if (end < totalPages - 1) items.push("ellipsis");

  items.push(totalPages);
  return items;
}

const baseButton =
  "grid h-9 min-w-9 place-items-center rounded-md px-3 text-body-sm transition-colors";

export default function Pagination({
  page,
  totalPages,
  onChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${baseButton} text-primary-element-100 hover:bg-primary-element-10 disabled:cursor-not-allowed disabled:text-primary-element-40`}
      >
        Prev
      </button>

      {buildPages(page, totalPages).map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            className="px-1 text-body-sm text-primary-element-60"
          >
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? "page" : undefined}
            className={`${baseButton} ${
              item === page
                ? "bg-primary-element-utama text-primary-element-0"
                : "bg-primary-element-10 text-primary-element-100 hover:bg-primary-element-20"
            }`}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={`${baseButton} bg-primary-element-10 text-primary-element-100 hover:bg-primary-element-20 disabled:cursor-not-allowed disabled:text-primary-element-40`}
      >
        Next
      </button>
    </nav>
  );
}
