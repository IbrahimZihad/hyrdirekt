export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="6" fill="#0F4C5C" />
      <path
        d="M14 6.5L6.5 12.5V21H11.5V15.5H16.5V21H21.5V12.5L14 6.5Z"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="12" r="1.5" fill="#D97706" />
    </svg>
  );
}
