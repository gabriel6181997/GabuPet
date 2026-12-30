import { useState } from "react";
import { TextInput, type TextInputProps, View } from "react-native";

import { FormField } from "@/components/ui/form-field";

type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  /** お問い合わせの内容のように、何行も書く欄 */
  isMultiline?: boolean;
  /** キーボードの種類や自動入力など、欄ごとに変えるもの */
  inputProps?: Omit<
    TextInputProps,
    "value" | "onChangeText" | "placeholder" | "multiline" | "className" | "onFocus" | "onBlur"
  >;
  onBlur?: () => void;
  className?: string;
};

export const TextField = (props: TextFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const focusedBorder = isFocused ? "border-foreground-muted" : "border-border";
  const border = props.error === undefined ? focusedBorder : "border-danger";

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    props.onBlur?.();
  };

  return (
    <FormField label={props.label} hint={props.hint} error={props.error} className={props.className}>
      <View className={`rounded-[14px] border-[1.5px] bg-surface ${border}`}>
        <TextInput
          accessibilityHint={props.error ?? props.hint}
          accessibilityLabel={props.label}
          {...props.inputProps}
          className={`px-4 font-rounded-medium text-[15px] text-foreground outline-none ${props.isMultiline ? "h-42 py-3.5" : "h-12"}`}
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
