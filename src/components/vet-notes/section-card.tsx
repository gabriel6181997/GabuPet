import { type PropsWithChildren } from "react";
import { Pressable, Text, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/icon";

type SectionTone = "vetNote" | "question" | "visit" | "medicine";

type SectionCardProps = PropsWithChildren<{
  tone: SectionTone;
  title: string;
  /** 見出しの右の文字のボタン（「編集」など） */
  actionLabel?: string;
  onActionPress?: () => void;
}>;

const tones = {
  vetNote: {
    card: "border-border bg-surface",
    icon: "vetNote",
    background: "bg-vet-note-soft",
    accent: "accent-accent",
  },
  question: {
    card: "border-question-soft bg-question-surface",
    icon: "question",
    background: "bg-question-soft",
    accent: "accent-question",
  },
  visit: {
    card: "border-border bg-surface",
    icon: "stethoscope",
    background: "bg-vaccine-soft",
    accent: "accent-vaccine",
  },
  medicine: {
    card: "border-border bg-surface",
    icon: "medicine",
    background: "bg-medicine-soft",
    accent: "accent-medicine",
  },
} as const satisfies Record<SectionTone, { card: string; icon: IconName; background: string; accent: string }>;

/** カルテの中の、アイコンと見出しのついたカード */
export const SectionCard = (props: SectionCardProps) => {
  const tone = tones[props.tone];

  return (
    <View className={`gap-2.5 rounded-[20px] border p-4 ${tone.card}`}>
      <View className="flex-row items-center gap-2">
        <View className={`size-7.5 items-center justify-center rounded-[10px] ${tone.background}`}>
          <Icon name={tone.icon} size={15} colorClassName={tone.accent} />
        </View>
        <Text
          accessibilityRole="header"
          className="flex-1 font-rounded-black text-sm text-foreground"
          numberOfLines={3}
        >
          {props.title}
        </Text>
        {props.actionLabel !== undefined && (
          <Pressable
            accessibilityLabel={`${props.title} ${props.actionLabel}`}
            accessibilityRole="button"
            className="min-h-8 justify-center px-1 active:opacity-60"
            hitSlop={8}
            onPress={props.onActionPress}
          >
            <Text className="font-rounded-bold text-[13px] text-primary">{props.actionLabel}</Text>
          </Pressable>
        )}
      </View>
      {props.children}
    </View>
  );
};
