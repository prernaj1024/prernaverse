"use client";

import { useTheme } from "@/theme/ThemeProvider";

const LABEL: Record<string, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

export function ThemeToggle() {
  const { preference, cyclePreference } = useTheme();

  return (
    <button
      type="button"
      className="ui-chip px-3.5 py-2 text-[0.8rem] font-medium text-muted"
      aria-label={`Theme: ${LABEL[preference]}. Click to change.`}
      title="Cycle light, dark, and system"
      onClick={cyclePreference}
    >
      {LABEL[preference]}
    </button>
  );
}
