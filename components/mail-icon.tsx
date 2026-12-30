export function MailIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <rect x="1" y="3.5" width="22" height="17" rx="3.5" />
      <path d="m2.5 6 9.5 7.5L21.5 6" />
    </svg>
  );
}
