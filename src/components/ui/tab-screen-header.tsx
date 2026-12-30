import { Text, View } from "react-native";

type TabScreenHeaderProps = {
  title: string;
  subtitle?: string;
};

/** 下のタブで開く画面の、大きな見出し */
export const TabScreenHeader = (props: TabScreenHeaderProps) => {
  return (
    <View className="gap-1 bg-background px-6 pt-safe-offset-3 pb-2.5">
      <Text accessibilityRole="header" className="font-rounded-black text-[26px] text-foreground">
        {props.title}
      </Text>
      {props.subtitle !== undefined && (
        <Text className="font-rounded-bold text-[13px] text-foreground-sub">{props.subtitle}</Text>
      )}
    </View>
  );
};
