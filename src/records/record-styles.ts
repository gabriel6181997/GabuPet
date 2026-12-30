import { type IconName } from "@/components/ui/icon";

export type RecordType = "vaccine" | "medicine" | "weight" | "vetNote" | "grooming";

/** 記録の種類ごとのアイコンと色 */
export const recordStyles = {
  vaccine: { icon: "vaccine", background: "bg-vaccine-soft", text: "text-vaccine", accent: "accent-vaccine" },
  medicine: { icon: "medicine", background: "bg-medicine-soft", text: "text-medicine", accent: "accent-medicine" },
  weight: { icon: "weight", background: "bg-weight-soft", text: "text-weight", accent: "accent-weight" },
  vetNote: { icon: "vetNote", background: "bg-vet-note-soft", text: "text-vet-note", accent: "accent-accent" },
  grooming: { icon: "scissors", background: "bg-grooming-soft", text: "text-grooming", accent: "accent-grooming" },
} as const satisfies Record<RecordType, { icon: IconName; background: string; text: string; accent: string }>;
