type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

export default function SearchField({
  value,
  onChange,
  placeholder = "Search",
  className = "",
}: SearchFieldProps) {
  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-primary-element-60"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>

      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-11 w-full rounded-full border border-primary-element-20 bg-primary-element-0 pl-11 pr-4 text-body text-primary-element-100 placeholder:text-primary-element-50 focus:border-secondary-element-utama focus:outline-none focus:ring-2 focus:ring-secondary-element-20"
      />
    </div>
  );
}
