import type { ReactNode } from "react";

interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, children }: Props) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-sage">{eyebrow}</p>}
      <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-forest sm:text-4xl">{title}</h1>
      {description && <p className="mt-4 text-base leading-relaxed text-ink/75">{description}</p>}
      {children}
    </div>
  );
}
