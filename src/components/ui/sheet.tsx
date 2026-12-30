import { type PropsWithChildren } from "react";
import { Text, View } from "react-native";

type SheetProps = PropsWithChildren<{
  title: string;
  /** 長い一覧など、シートの高さいっぱいに広げて中でスクロールするとき。tallSheetScreenOptions と一緒に使う */
  isFullHeight?: boolean;
}>;

/** 下から出てくるシートの中身の枠。ふつうは高さを中身に合わせるので、画面いっぱいに広がる Screen は使わない */
export const Sheet = (props: SheetProps) => {
  return (
    // iOS のシートは、すぐ下にスクロールする一覧を見つけると、左上からシート全体に広げてしまう。
    // この枠が省かれると一覧がすぐ下に来るので、collapsable={false} で残す
    <View
      className={`gap-3.5 bg-background px-6 pt-7 ${props.isFullHeight ? "flex-1" : "pb-safe-offset-6"}`}
      collapsable={false}
    >
      <Text accessibilityRole="header" className="font-rounded-black text-lg text-foreground">
        {props.title}
      </Text>
      {props.children}
    </View>
  );
};
