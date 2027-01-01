import { type PropsWithChildren, type ReactNode } from "react";
import { KeyboardAvoidingView, ScrollView } from "react-native";

type ScreenProps = PropsWithChildren<{
  header: ReactNode;
  /** 下のタブで開く画面か。下の余白はタブバーが持つので、二重につけない */
  isTab?: boolean;
  /** 背景を白にする。人に見せる画面で使い、ヘッダーもそろえる */
  isWhite?: boolean;
  /** 中身が FlatList などで、自分でスクロールするか。余白も中身のほうで付ける */
  hasOwnScroll?: boolean;
}>;

/** ヘッダーと、スクロールする中身の枠。キーボードが出ても入力欄が隠れないようにする */
export const Screen = (props: ScreenProps) => {
  return (
    <KeyboardAvoidingView behavior="padding" className={`flex-1 ${props.isWhite ? "bg-surface" : "bg-background"}`}>
      {props.header}
      {props.hasOwnScroll ? (
        props.children
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerClassName={`gap-4 px-6 pt-2 ${props.isTab ? "pb-6" : "pb-safe-offset-6"}`}
          keyboardShouldPersistTaps="handled"
        >
          {props.children}
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
};
