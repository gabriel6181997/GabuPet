import { Pressable, Text } from "react-native";

import { Icon } from "@/components/ui/icon";

type TodayButtonProps = {
  label: string;
  /** 今日の分がもうついているか */
  isDone: boolean;
  tone: "medicine" | "grooming";
  isDisabled?: boolean;
  onPress: () => void;
};

const tones = {
  medicine: {
    idle: { container: "border-medicine bg-surface", text: "text-medicine", accent: "accent-medicine" },
    done: { container: "border-vaccine-soft bg-vaccine-soft", text: "text-vaccine", accent: "accent-vaccine" },
  },
  grooming: {
    idle: { container: "border-grooming bg-surface", text: "text-grooming", accent: "accent-grooming" },
    done: { container: "border-grooming-soft bg-grooming-soft", text: "text-grooming", accent: "accent-grooming" },
  },
} as const;

/** 「今日あげた」「今日お手入れした」。押すと今日の分がつき、もう一度押すと取り消せる */
export const TodayButton = (props: TodayButtonProps) => {
  const style = tones[props.tone][props.isDone ? "done" : "idle"];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: props.isDone, disabled: props.isDisabled }}
      className={`min-h-11 flex-row items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] px-3 py-2 active:opacity-70 ${style.container}`}
      disabled={props.isDisabled}
      onPress={props.onPress}
    >
      <Icon name="check" size={18} colorClassName={style.accent} />
      <Text className={`font-rounded-bold text-sm ${style.text}`}>{props.label}</Text>
    </Pressable>
  );
};
