import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#234B3A" />
      {/* leaf */}
      <path
        d="M11 28c0-9 6-15 17-16 .6 9-4.5 16.5-14 16.800"
        fill="#C6D8C1"
        transform="translate(0 0)"
      />
      <path d="M12 29c4-5 8-9 14-13" stroke="#234B3A" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      {/* capsule dot */}
      <circle cx="29.500" cy="29" r="3" fill="#8FAF98" />
    </svg>
  );
}

export function Logo({ withTagline = false }: { withTagline?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="NutriPharm home">
      <LogoMark />
      <span className="flex flex-col leading-tight">
        <span className="font-serif text-xl font-semibold tracking-tight text-forest">NutriPharm</span>
        {withTagline && <span className="text-xs text-muted">Smarter Choices. Safer Health.</span>}
      </span>
    </Link>
  );
}
