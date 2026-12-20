import type { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function FeatureCard({ icon: Icon, title, description }: Props) {
  return (
    <div className="rounded-2xl border border-line bg-white p-6 transition-shadow hover:shadow-soft">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-leaf/50 text-forest">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-serif text-lg font-semibold text-forest">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink/70">{description}</p>
    </div>
  );
}
