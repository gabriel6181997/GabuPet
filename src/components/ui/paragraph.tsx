import { Text } from "react-native";

type ParagraphProps = {
  text: string;
  /** lead は画面の初めの説明、note は欄やボタンのそばの補足 */
  variant?: "lead" | "note";
  className?: string;
};

const variants = {
  lead: "text-sm leading-[23px] text-foreground-sub",
  note: "text-xs leading-[19px] text-foreground-muted",
} as const;

/** 画面の中の説明の文 */
export const Paragraph = (props: ParagraphProps) => {
  return (
    <Text className={`font-rounded-medium ${variants[props.variant ?? "lead"]} ${props.className ?? ""}`}>
      {props.text}
    </Text>
  );
};
