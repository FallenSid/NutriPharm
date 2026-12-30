"use client";

import { ArrowRight, Loader2 } from "lucide-react";

interface Props {
  onClick: () => void;
  loading?: boolean;
}

export function CompatibilityButton({ onClick, loading = false }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-sm font-medium text-white shadow-soft transition-colors hover:bg-forest-dark disabled:cursor-wait disabled:opacity-80 sm:w-auto sm:px-6 sm:py-3"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {loading ? "Checking…" : "Check Compatibility"}
      {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}
