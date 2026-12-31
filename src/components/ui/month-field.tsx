import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, Pressable, Text, View } from "react-native";

import { PickerModal } from "@/components/ui/picker-modal";
import { SelectField } from "@/components/ui/select-field";
import { useFormatters } from "@/i18n/use-formatters";

type MonthFieldProps = {
  label: string;
  /** 1〜12。まだ選んでいないときは null */
  value: number | null;
  onChange: (month: number | null) => void;
  hasError?: boolean;
  className?: string;
};

const months = Array.from({ length: 12 }, (_, index) => {
  return index + 1;
});

/** 月の欄（任意）。押すと12か月の一覧を開き、選んだあとは「×」で消せる */
export const MonthField = (props: MonthFieldProps) => {
  const { t } = useTranslation();
  const { formatMonth } = useFormatters();
  const [isOpen, setIsOpen] = useState(false);

  const handlePress = () => {
    Keyboard.dismiss();
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleClear = () => {
    props.onChange(null);
  };

  return (
    <>
      <SelectField
        className={props.className}
        hasError={props.hasError}
        isClearable
        label={props.label}
        placeholder={t("common.notSet")}
        value={props.value === null ? undefined : formatMonth(props.value)}
        onClear={handleClear}
        onPress={handlePress}
      />
      {isOpen && (
        <PickerModal title={props.label} onClose={handleClose}>
          <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-2 py-2">
            {months.map((month) => {
              const isSelected = month === props.value;

              const handleMonthPress = () => {
                setIsOpen(false);
                props.onChange(month);
              };

              return (
                <Pressable
                  key={month}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  className={`min-h-12 w-[22%] grow items-center justify-center rounded-[14px] border-[1.5px] active:opacity-70 ${isSelected ? "border-primary bg-primary" : "border-border bg-surface"}`}
                  onPress={handleMonthPress}
                >
                  <Text className={`font-rounded-bold text-[15px] ${isSelected ? "text-white" : "text-foreground"}`}>
                    {formatMonth(month)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </PickerModal>
      )}
    </>
  );
};
