import { type Species } from "./pet";

/** ペットの種類ごとの色 */
export const speciesStyles = {
  cat: { background: "bg-cat-soft", text: "text-cat", accent: "accent-cat" },
  dog: { background: "bg-dog-soft", text: "text-dog", accent: "accent-dog" },
} as const satisfies Record<Species, { background: string; text: string; accent: string }>;
