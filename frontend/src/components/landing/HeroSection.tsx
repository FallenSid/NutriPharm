import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BotanicalIllustration } from "./BotanicalIllustration";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 pt-14 sm:px-8 md:grid-cols-[1.15fr_0.85fr] md:pb-28 md:pt-24">
        <div>
          <p className="mb-5 text-xs font-medium uppercase tracking-[0.18em] text-sage">Smarter Choices. Safer Health.</p>
          <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-forest sm:text-5xl lg:text-6xl">
            Understand What Goes With Your Medicine.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/75">
            NutriPharm helps you see how your medicines may interact with the Indian foods and drinks you eat every day,
            from dal and roti to chai and curd, with every finding labelled by how well it is supported.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/checker"
              className="inline-flex items-center gap-2 rounded-xl bg-forest px-6 py-3.5 text-base font-medium text-white shadow-soft transition-colors hover:bg-forest-dark"
            >
              Check Compatibility
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="#how-it-works" className="px-2 py-3 text-sm font-medium text-forest underline-offset-4 hover:underline">
              How it works
            </Link>
          </div>
          <p className="mt-6 text-xs text-muted">Educational prototype · uses demonstration data · not medical advice</p>
        </div>

        <div className="mx-auto w-full max-w-sm md:max-w-none">
          <BotanicalIllustration className="h-auto w-full" />
        </div>
      </div>
    </section>
  );
}
