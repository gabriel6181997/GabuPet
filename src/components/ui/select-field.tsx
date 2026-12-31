import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { FormField } from "@/components/ui/form-field";
import { Icon, type IconName } from "@/components/ui/icon";

type SelectFieldProps = {
  label: string;
  labelBadge?: string;
  /** 選んだ値。まだ選んでいないときは渡さない */
  value?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  /** エラーの文は別の所に出し、枠だけ赤くするとき */
  hasError?: boolean;
  /** 右端のアイコン。日付は calendar、時刻は clock */
  icon?: IconName;
  onPress: () => void;
  /** 任意の欄。選んだあとに「×」を出して、onClear で空に戻せるようにする */
  isClearable?: boolean;
  onClear?: () => void;
  className?: string;
};

/** 見た目は入力欄と同じで、押すと日付や種類を選ぶ画面を開く欄 */
export const SelectField = (props: SelectFieldProps) => {
  const { t } = useTranslation();
  const hasClearButton = (props.isClearable ?? false) && props.value !== undefined;
  const text = props.value ?? props.placeholder ?? "";

  return (
    <FormField
      label={props.label}
      labelBadge={props.labelBadge}
      hint={props.hint}
      error={props.error}
      className={props.className}
    >
      <View
        className={`flex-row items-center rounded-[14px] border-[1.5px] bg-surface ${props.error !== undefined || props.hasError ? "border-danger" : "border-border"}`}
      >
        <Pressable
          accessibilityHint={props.error ?? props.hint}
          accessibilityLabel={`${props.label} ${text}`}
          accessibilityRole="button"
          className="min-h-[47px] flex-1 flex-row items-center gap-2 rounded-[14px] px-4 active:bg-surface-muted"
          onPress={props.onPress}
        >
          <Text
            className={`flex-1 font-rounded-medium text-[15px] ${props.value === undefined ? "text-foreground-muted" : "text-foreground"}`}
          >
            {text}
          </Text>
          {!hasClearButton && (
            <Icon name={props.icon ?? "chevronDown"} size={20} colorClassName="accent-foreground-muted" />
          )}
        </Pressable>
        {hasClearButton && (
          <Pressable
            accessibilityLabel={t("common.clearField", { label: props.label })}
            accessibilityRole="button"
            className="size-11 items-center justify-center active:opacity-60"
            onPress={props.onClear}
          >
            <Icon name="close" size={18} colorClassName="accent-foreground-muted" />
          </Pressable>
        )}
      </View>
    </FormField>
  );
};
