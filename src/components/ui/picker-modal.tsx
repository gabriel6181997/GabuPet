import { type PropsWithChildren } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, Text, View } from "react-native";

import { Button } from "@/components/ui/button";

type PickerModalProps = PropsWithChildren<{
  title: string;
  onClose: () => void;
  /** 渡さないときは「完了」を出さない（押した時点で決まるもの） */
  onDone?: () => void;
}>;

/** 日付・時刻・月を選ぶときに、下から出す枠。表示している間だけ置く */
export const PickerModal = (props: PickerModalProps) => {
  const { t } = useTranslation();

  return (
    <Modal animationType="fade" transparent visible onRequestClose={props.onClose}>
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityLabel={t("common.close")}
          accessibilityRole="button"
          className="absolute inset-0 bg-overlay"
          onPress={props.onClose}
        />
        <View accessibilityViewIsModal className="gap-3 rounded-t-[28px] bg-background px-6 pt-6 pb-safe-offset-4">
          <Text accessibilityRole="header" className="text-center font-rounded-black text-lg text-foreground">
            {props.title}
          </Text>
          {props.children}
          <View className="flex-row gap-2.5">
            <Button
              className="flex-1"
              label={t("common.cancel")}
              size="medium"
              variant="secondary"
              onPress={props.onClose}
            />
            {props.onDone && (
              <Button className="flex-1" label={t("common.done")} size="medium" onPress={props.onDone} />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};
