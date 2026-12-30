import { type PropsWithChildren } from "react";
import { Text, View } from "react-native";

type SheetProps = PropsWithChildren<{ title: string }>;

/** 下から出てくるシートの中身の枠。高さを中身に合わせるので、画面いっぱいに広がる Screen は使わない */
export const Sheet = (props: SheetProps) => {
  return (
    <View className="gap-3.5 bg-background px-6 pt-7 pb-safe-offset-6">
      <Text accessibilityRole="header" className="font-rounded-black text-lg text-foreground">
        {props.title}
      </Text>
      {props.children}
    </View>
  );
};
