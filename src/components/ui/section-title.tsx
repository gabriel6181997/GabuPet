import { Text } from "react-native";

type SectionTitleProps = { title: string };

/** 画面の中の見出し */
export const SectionTitle = (props: SectionTitleProps) => {
  return (
    <Text accessibilityRole="header" className="mt-1 font-rounded-black text-base text-foreground">
      {props.title}
    </Text>
  );
};
