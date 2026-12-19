import { cn } from "@/lib/cn";

const fieldClass =
  "mt-2 w-full rounded-2xl border border-line bg-paper px-4 py-3 text-base text-ink outline-none transition [color:var(--ink)] [-webkit-text-fill-color:var(--ink)] placeholder:text-muted placeholder:opacity-100 focus:border-plum";

export function TextField({
  id,
  label,
  className,
  ...props
}: React.ComponentProps<"input"> & { label: string }) {
  return (
    <label htmlFor={id} className="block text-sm font-medium text-ink">
      {label}
      <input id={id} className={cn(fieldClass, className)} {...props} />
    </label>
  );
}

export function TextArea({
  id,
  label,
  className,
  ...props
}: React.ComponentProps<"textarea"> & { label: string }) {
  return (
    <label htmlFor={id} className="block text-sm font-medium text-ink">
      {label}
      <textarea
        id={id}
        className={cn(fieldClass, "min-h-32 resize-y", className)}
        {...props}
      />
    </label>
  );
}
