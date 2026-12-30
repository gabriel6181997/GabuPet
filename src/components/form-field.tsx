import { type PropsWithChildren } from "react";
import { Text, View } from "react-native";

type FormFieldProps = PropsWithChildren<{
  label: string;
  /** 入力のしかたの説明。エラーがあるときは、代わりにエラーを出す */
  hint?: string;
  error?: string;
  className?: string;
}>;

/** 入力欄やチップの上につける見出しと、下に出す説明・エラー */
export const FormField = (props: FormFieldProps) => {
  return (
    <View className={`gap-1.5 ${props.className ?? ""}`}>
      <Text className="font-rounded-bold text-[13px] text-foreground-sub">{props.label}</Text>
      {props.children}
      {props.error !== undefined ? (
        <Text accessibilityLiveRegion="polite" className="font-rounded-bold text-xs text-danger">
          {props.error}
        </Text>
      ) : (
        props.hint !== undefined && (
          <Text className="font-rounded-medium text-xs text-foreground-muted">{props.hint}</Text>
        )
      )}
    </View>
  );
};
