"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/checker", label: "Checker" },
  { href: "/about", label: "About" },
  { href: "/methodology", label: "Methodology" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
        <div className="min-w-0">
          <Logo />
        </div>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                isActive(l.href) ? "bg-leaf/50 font-medium text-forest" : "text-ink/80 hover:bg-leaf/30 hover:text-forest"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/checker"
            className="ml-3 rounded-lg bg-forest px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-forest-dark"
          >
            Check Compatibility
          </Link>
        </nav>

        <button
          type="button"
          className="shrink-0 rounded-lg p-2 text-forest hover:bg-leaf/40 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-line bg-cream px-4 pb-4 pt-2 sm:px-8 md:hidden" aria-label="Mobile">
          <ul className="flex flex-col gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`block rounded-lg px-3 py-2.5 text-sm ${
                    isActive(l.href) ? "bg-leaf/50 font-medium text-forest" : "text-ink/80"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/checker"
                onClick={() => setOpen(false)}
                className="mt-2 block rounded-lg bg-forest px-3 py-2.5 text-center text-sm font-medium text-white"
              >
                Check Compatibility
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
