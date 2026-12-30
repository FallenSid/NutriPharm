import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BotanicalIllustration } from "./BotanicalIllustration";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-16 pt-10 sm:px-8 md:grid-cols-[1.15fr_0.85fr] md:pb-28 md:pt-24">
        <div className="min-w-0">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-sage sm:mb-5">Smarter Choices. Safer Health.</p>
          <h1 className="font-serif text-3xl font-semibold leading-[1.08] tracking-tight text-forest min-[375px]:text-4xl sm:text-5xl lg:text-6xl">
            Understand What Goes With Your Medicine.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/75 sm:mt-6 sm:text-lg">
            NutriPharm helps you see how your medicines may interact with the Indian foods and drinks you eat every day,
            from dal and roti to chai and curd, with every finding labelled by how well it is supported.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
            <Link
              href="/checker"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-medium text-white shadow-soft transition-colors hover:bg-forest-dark sm:px-6 sm:py-3.5 sm:text-base"
            >
              Check Compatibility
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="#how-it-works" className="px-2 py-2.5 text-sm font-medium text-forest underline-offset-4 hover:underline sm:py-3">
              How it works
            </Link>
          </div>
          <p className="mt-5 text-xs text-muted sm:mt-6">Educational prototype · uses demonstration data · not medical advice</p>
        </div>

        <div className="mx-auto w-full min-w-0 max-w-xs sm:max-w-sm md:max-w-none">
          <BotanicalIllustration className="h-auto w-full" />
        </div>
      </div>
    </section>
  );
}
