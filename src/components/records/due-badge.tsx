import { Text, View } from "react-native";

type DueBadgeProps = {
  label: string;
  /** urgent は予定日が近いとき */
  tone: "medicine" | "grooming" | "urgent";
};

const tones = {
  medicine: { container: "bg-medicine-soft", text: "text-medicine" },
  grooming: { container: "bg-grooming-soft", text: "text-grooming" },
  urgent: { container: "bg-primary-soft", text: "text-primary" },
} as const;

/** カードの右上の「あと3日」「今日」 */
export const DueBadge = (props: DueBadgeProps) => {
  const tone = tones[props.tone];

  return (
    <View className={`rounded-full px-2.5 py-1 ${tone.container}`}>
      <Text className={`font-rounded-bold text-[11px] ${tone.text}`}>{props.label}</Text>
    </View>
  );
};
