import { useState } from "react";
import { TextInput, type TextInputInstance, type TextInputProps, View } from "react-native";

import { FormField } from "@/components/ui/form-field";

type TextFieldProps = {
  label: string;
  labelBadge?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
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

  return (
    <FormField
      label={props.label}
      labelBadge={props.labelBadge}
      hint={props.hint}
      error={props.error}
      className={props.className}
    >
      <View className={`rounded-[14px] border-[1.5px] bg-surface ${border}`}>
        <TextInput
          ref={handleInputRef}
          accessibilityHint={props.error ?? props.hint}
          accessibilityLabel={props.label}
          {...props.inputProps}
          className={`px-4 text-foreground outline-none ${textStyles[props.variant ?? "default"]} ${props.isMultiline ? "h-42 py-3.5" : "h-12"}`}
          multiline={props.isMultiline}
          placeholder={props.placeholder}
          placeholderTextColorClassName="accent-foreground-muted"
          textAlignVertical={props.isMultiline ? "top" : "center"}
          value={props.value}
          onBlur={handleBlur}
          onChangeText={props.onChangeText}
          onFocus={handleFocus}
        />
      </View>
    </FormField>
  );
};
