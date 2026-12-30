import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, Text, View } from "react-native";

import { Button } from "@/components/ui/button";

import { DateWheel } from "./date-wheel";
import { type DatePickerProps } from "./types";

/** 日付を選ぶ画面（iOS・Web）。下から出し、「完了」を押すまでは選んだことにしない。表示している間だけ置く */
export const DatePicker = (props: DatePickerProps) => {
  const { t } = useTranslation();
  const [date, setDate] = useState(props.value);

  const handleDateChange = (nextDate: typeof date) => {
    setDate(nextDate);
  };

  const handleClose = () => {
    props.onClose();
  };

  const handleDonePress = () => {
    props.onSelect(date);
  };

  return (
    <Modal animationType="fade" transparent visible onRequestClose={handleClose}>
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityLabel={t("common.close")}
          accessibilityRole="button"
          className="absolute inset-0 bg-overlay"
          onPress={handleClose}
        />
        <View accessibilityViewIsModal className="gap-3 rounded-t-[28px] bg-background px-6 pt-6 pb-safe-offset-4">
          <Text accessibilityRole="header" className="text-center font-rounded-black text-lg text-foreground">
            {props.title}
          </Text>
          <DateWheel
            maximumDate={props.maximumDate}
            minimumDate={props.minimumDate}
            value={date}
            onChange={handleDateChange}
          />
          <View className="flex-row gap-2.5">
            <Button
              className="flex-1"
              label={t("common.cancel")}
              size="medium"
              variant="secondary"
              onPress={handleClose}
            />
            <Button className="flex-1" label={t("common.done")} size="medium" onPress={handleDonePress} />
          </View>
        </View>
      </View>
    </Modal>
  );
};
