import { Text } from "react-native";

type GroupTitleProps = { title: string };

/** 設定の画面などで、まとまりの上につける小さい見出し */
export const GroupTitle = (props: GroupTitleProps) => {
  return (
    <Text accessibilityRole="header" className="mt-1 font-rounded-black text-[13px] text-foreground-sub">
      {props.title}
    </Text>
  );
};
