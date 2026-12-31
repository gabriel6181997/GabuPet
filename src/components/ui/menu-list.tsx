import { Children, type PropsWithChildren } from "react";
import { View } from "react-native";

/** 設定の画面などの、線で区切った行のまとまり。中には MenuRow を並べる */
export const MenuList = (props: PropsWithChildren) => {
  return (
    <View className="overflow-hidden rounded-[20px] border border-border bg-surface px-3.5 py-0.5">
      {Children.map(props.children, (child, index) => {
        return <View className={index > 0 ? "border-t border-border" : ""}>{child}</View>;
      })}
    </View>
  );
};
