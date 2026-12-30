import { Pressable, Text } from "react-native";

import { FormField } from "@/components/ui/form-field";
import { Icon, type IconName } from "@/components/ui/icon";

type SelectFieldProps = {
  label: string;
  /** 選んだ値。まだ選んでいないときは渡さない */
  value?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  /** 右端のアイコン。日付は calendar、時刻は clock */
  icon?: IconName;
  onPress: () => void;
  className?: string;
};

/** 見た目は入力欄と同じで、押すと日付や種類を選ぶ画面を開く欄 */
export const SelectField = (props: SelectFieldProps) => {
  const text = props.value ?? props.placeholder ?? "";

  return (
    <FormField label={props.label} hint={props.hint} error={props.error} className={props.className}>
      <Pressable
        accessibilityHint={props.error ?? props.hint}
        accessibilityLabel={`${props.label} ${text}`}
        accessibilityRole="button"
        className={`min-h-[50px] flex-row items-center gap-2 rounded-[14px] border-[1.5px] bg-surface px-4 active:bg-surface-muted ${props.error === undefined ? "border-border" : "border-danger"}`}
        onPress={props.onPress}
      >
        <Text
          className={`flex-1 font-rounded-medium text-[15px] ${props.value === undefined ? "text-foreground-muted" : "text-foreground"}`}
        >
          {text}
        </Text>
        <Icon name={props.icon ?? "chevronDown"} size={20} colorClassName="accent-foreground-muted" />
      </Pressable>
    </FormField>
  );
};
