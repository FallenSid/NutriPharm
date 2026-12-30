const steps = [
  { title: "Choose your medicines", text: "Search by generic or brand name, such as Warfarin or Ecosprin." },
  { title: "Pick the foods you eat", text: "Browse everyday Indian foods and drinks by category, or search by name." },
  { title: "Review the findings", text: "See each medicine–food pair separately, with its evidence and precautions." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-y border-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-16 md:py-20">
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-forest">How it works</h2>
        <ol className="mt-8 grid grid-cols-1 gap-8 sm:mt-10 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="relative">
              <span className="font-serif text-4xl font-semibold text-leaf">0{i + 1}</span>
              <h3 className="mt-2 text-base font-semibold text-ink">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/70">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
