import { Pressable, Text } from "react-native";

import { Icon } from "@/components/ui/icon";

type AddButtonProps = {
  label: string;
  tone: "vetNote" | "question" | "visit" | "neutral";
  /** 入力欄を増やすボタンは、点線にする */
  isDashed?: boolean;
  onPress: () => void;
};

const tones = {
  vetNote: { border: "border-primary", text: "text-primary", accent: "accent-primary" },
  question: { border: "border-question", text: "text-question", accent: "accent-question" },
  visit: { border: "border-vaccine", text: "text-vaccine", accent: "accent-vaccine" },
  neutral: { border: "border-border", text: "text-foreground-sub", accent: "accent-foreground-sub" },
} as const;

/** カルテの中に記録や入力欄を増やす、＋のついた小さいボタン */
export const AddButton = (props: AddButtonProps) => {
  const tone = tones[props.tone];

  return (
    <Pressable
      accessibilityRole="button"
      className={`min-h-11 flex-row items-center justify-center gap-1.5 rounded-xl border-[1.5px] px-3 py-2 active:opacity-60 ${tone.border} ${props.isDashed ? "border-dashed" : ""}`}
      onPress={props.onPress}
    >
      <Icon name="plus" size={16} colorClassName={tone.accent} />
      <Text className={`shrink text-center font-rounded-bold text-[13px] ${tone.text}`}>{props.label}</Text>
    </Pressable>
  );
};
