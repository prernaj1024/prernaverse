export function SectionHeading({
  id,
  eyebrow,
  title,
  children,
  size = "section",
}: {
  id: string;
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
  size?: "display" | "section";
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-[0.72rem] font-medium uppercase tracking-[0.24em] text-plum">
        {eyebrow}
      </p>
      <h2
        id={id}
        className={
          size === "display"
            ? "mt-4 text-balance font-display text-4xl font-light leading-[1.05] tracking-[-0.03em] text-ink md:text-5xl"
            : "mt-4 text-balance font-display text-3xl font-light leading-[1.08] tracking-[-0.03em] text-ink md:text-4xl"
        }
      >
        {title}
      </h2>
      {children ? (
        <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-muted">
          {children}
        </p>
      ) : null}
    </div>
  );
}
