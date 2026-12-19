import { cn } from "@/lib/cn";

export function Section({
  id,
  labelledBy,
  children,
  className,
  station,
  inset = true,
}: {
  id: string;
  labelledBy: string;
  children: React.ReactNode;
  className?: string;
  station?: string;
  /** Inner max-width column. Disable for full-bleed layouts such as presentation. */
  inset?: boolean;
}) {
  return (
    <section
      id={id}
      data-station={station ?? id}
      aria-labelledby={labelledBy}
      className={cn("relative z-10 w-full border-t border-line bg-ivory", className)}
    >
      {inset ? (
        <div className="mx-auto w-full max-w-6xl px-6 py-16 md:px-10 md:py-24">{children}</div>
      ) : (
        children
      )}
    </section>
  );
}
