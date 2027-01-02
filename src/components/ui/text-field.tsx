import { useState } from "react";
import { Pressable, TextInput, type TextInputInstance, type TextInputProps, View } from "react-native";

import { type FieldCounter, FormField } from "@/components/ui/form-field";
import { Icon, type IconName } from "@/components/ui/icon";

type TextFieldProps = {
  label: string;
  labelBadge?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  /** 欄の右に出すアイコン。検索の虫めがねなど */
  icon?: IconName;
  /** 欄の右に出すボタン。パスワードの表示の切り替えなど。icon とは一緒に使わない */
  action?: { icon: IconName; label: string; onPress: () => void };
  hint?: string;
  error?: string;
  counter?: FieldCounter;
  /** お問い合わせの内容のように、何行も書く欄 */
  isMultiline?: boolean;
  /** code は確認コードの欄。大きな数字を、間をあけて出す */
  variant?: "default" | "code";
  /** 入力チェックに失敗した欄へ、カーソルを移すために使う */
  onInputRef?: (input: TextInputInstance | null) => void;
  /** キーボードの種類や自動入力など、欄ごとに変えるもの */
  inputProps?: Omit<
    TextInputProps,
    "value" | "onChangeText" | "placeholder" | "multiline" | "className" | "onFocus" | "onBlur"
  >;
  onBlur?: () => void;
  className?: string;
};

const textStyles = {
  default: "font-rounded-medium text-[15px]",
  code: "font-rounded-bold text-[22px] tracking-[6px]",
} as const;

const getRightPadding = (props: TextFieldProps) => {
  if (props.action) {
    return "pr-12";
  }

  return props.icon ? "pr-10.5" : "pr-4";
};

export const TextField = (props: TextFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const focusedBorder = isFocused ? "border-foreground-muted" : "border-border";
  const border = props.error === undefined ? focusedBorder : "border-danger";

  const handleInputRef = (input: TextInputInstance | null) => {
    props.onInputRef?.(input);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    props.onBlur?.();
  };

  const handleActionPress = () => {
    props.action?.onPress();
  };

  return (
    <FormField
      label={props.label}
      labelBadge={props.labelBadge}
      hint={props.hint}
      error={props.error}
      counter={props.counter}
      className={props.className}
    >
      <View className={`rounded-[14px] border-[1.5px] bg-surface ${border}`}>
        <TextInput
          ref={handleInputRef}
          accessibilityHint={props.error ?? props.hint}
          accessibilityLabel={props.label}
          {...props.inputProps}
          className={`pl-4 text-foreground outline-none ${textStyles[props.variant ?? "default"]} ${getRightPadding(props)} ${props.isMultiline ? "h-42 py-3.5" : "h-12"}`}
          multiline={props.isMultiline}
          placeholder={props.placeholder}
          placeholderTextColorClassName="accent-foreground-muted"
          textAlignVertical={props.isMultiline ? "top" : "center"}
          value={props.value}
          onBlur={handleBlur}
          onChangeText={props.onChangeText}
          onFocus={handleFocus}
        />
        {/* アイコンの上を押しても、入力を始められるようにする */}
        {props.icon && (
          <View className="pointer-events-none absolute inset-y-0 right-4 justify-center">
            <Icon name={props.icon} size={18} colorClassName="accent-foreground-muted" />
          </View>
        )}
        {props.action && (
          <Pressable
            accessibilityLabel={props.action.label}
            accessibilityRole="button"
            className="absolute inset-y-0 right-0 w-12 items-center justify-center active:opacity-60"
            onPress={handleActionPress}
          >
            <Icon name={props.action.icon} size={20} colorClassName="accent-foreground-muted" />
          </Pressable>
        )}
      </View>
    </FormField>
  );
};
