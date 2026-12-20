import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Logo withTagline />
          <p className="max-w-md text-xs leading-relaxed text-muted">
            Educational prototype using demonstration data. NutriPharm does not provide medical advice. Always consult a
            doctor or pharmacist about your medicines.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/80">
          <Link href="/checker" className="hover:text-forest">Checker</Link>
          <Link href="/about" className="hover:text-forest">About</Link>
          <Link href="/methodology" className="hover:text-forest">Methodology</Link>
        </nav>
      </div>
    </footer>
  );
}
