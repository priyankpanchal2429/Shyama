interface ModulePlaceholderProps {
  eyebrow: string;
  title: string;
  description: string;
  phaseNote: string;
}

export function ModulePlaceholder({
  eyebrow,
  title,
  description,
  phaseNote,
}: ModulePlaceholderProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="border-b border-hairline pb-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-ink">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal text-forest sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">{description}</p>
      </div>

      <div className="rounded-xl border border-hairline bg-white p-6">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-forest">
          Module Ready for Integration
        </p>
        <p className="mt-2 text-sm text-ink-secondary">{phaseNote}</p>
      </div>
    </div>
  );
}
