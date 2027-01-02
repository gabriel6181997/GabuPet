import { type PropsWithChildren } from "react";
import { Text, View } from "react-native";

import { Icon } from "@/components/ui/icon";

/** 欄の右下に出す、今の文字数と上限 */
export type FieldCounter = { text: string; isOver: boolean };

type FormFieldProps = PropsWithChildren<{
  label: string;
  /** 見出しの横に出す印（証明書から読み取った欄など） */
  labelBadge?: string;
  /** 入力のしかたの説明。エラーがあるときは、代わりにエラーを出す */
  hint?: string;
  error?: string;
  counter?: FieldCounter;
  className?: string;
}>;

/** 入力欄やチップの上につける見出しと、下に出す説明・エラー */
export const FormField = (props: FormFieldProps) => {
  return (
    <View className={`gap-1.5 ${props.className ?? ""}`}>
      <View className="flex-row flex-wrap items-center gap-2">
        <Text className="font-rounded-bold text-[13px] text-foreground-sub">{props.label}</Text>
        {props.labelBadge !== undefined && (
          <View className="flex-row items-center gap-1 rounded-full bg-vaccine-soft px-2 py-0.5">
            <Icon name="check" size={11} colorClassName="accent-vaccine" />
            <Text className="font-rounded-bold text-[11px] text-vaccine">{props.labelBadge}</Text>
          </View>
        )}
      </View>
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
      {props.counter !== undefined && (
        <Text
          className={`text-right text-xs ${props.counter.isOver ? "font-rounded-bold text-danger" : "font-rounded-medium text-foreground-muted"}`}
        >
          {props.counter.text}
        </Text>
      )}
    </View>
  );
};
