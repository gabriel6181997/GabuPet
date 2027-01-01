import { useTranslation } from "react-i18next";
import { Modal, Pressable, Text, View } from "react-native";

import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Icon, type IconName } from "@/components/ui/icon";

type ConfirmDialogProps = {
  isVisible: boolean;
  title: string;
  body?: string;
  /** 閉じるだけのお知らせにするときは、onConfirm と一緒に省く */
  confirmLabel?: string;
  /** 渡さないときは「キャンセル」 */
  cancelLabel?: string;
  onConfirm?: () => void;
  onCancel: () => void;
  /** danger は削除・退会など。アイコンの背景とボタンが赤になる */
  tone?: "default" | "danger";
  icon?: IconName;
  /** 削除中など。終わるまで閉じられなくなる */
  isLoading?: boolean;
  /** 削除などに失敗したときの文。ダイアログを開いたまま出す */
  error?: string;
};

const tones = {
  default: { iconContainer: "bg-weight-soft", icon: "info", iconColor: "accent-weight", button: "primary" },
  danger: { iconContainer: "bg-danger-soft", icon: "trash", iconColor: "accent-danger", button: "danger" },
} as const;

export const ConfirmDialog = (props: ConfirmDialogProps) => {
  const { t } = useTranslation();
  const tone = tones[props.tone ?? "default"];

  const handleCancel = () => {
    if (!props.isLoading) {
      props.onCancel();
    }
  };

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent
      statusBarTranslucent
      transparent
      visible={props.isVisible}
      onRequestClose={handleCancel}
    >
      <View className="flex-1 items-center justify-center px-6">
        <Pressable
          accessibilityLabel={t("common.close")}
          accessibilityRole="button"
          className="absolute inset-0 bg-overlay"
          onPress={handleCancel}
        />
        <View
          accessibilityLabel={props.title}
          accessibilityViewIsModal
          className="w-full max-w-80 items-center gap-3 rounded-[28px] bg-background px-6 pt-7 pb-5"
          role="alertdialog"
        >
          <View className={`size-14 items-center justify-center rounded-full ${tone.iconContainer}`}>
            <Icon name={props.icon ?? tone.icon} size={26} colorClassName={tone.iconColor} />
          </View>
          <Text accessibilityRole="header" className="text-center font-rounded-black text-lg text-foreground">
            {props.title}
          </Text>
          {props.body !== undefined && (
            <Text className="text-center font-rounded-medium text-[13px] leading-[21px] text-foreground-sub">
              {props.body}
            </Text>
          )}
          {props.error !== undefined && <ErrorMessage message={props.error} />}
          <View className="flex-row gap-2.5 self-stretch pt-2">
            <Button
              className="flex-1"
              isDisabled={props.isLoading}
              label={props.cancelLabel ?? t("common.cancel")}
              size="medium"
              variant="secondary"
              onPress={handleCancel}
            />
            {props.confirmLabel !== undefined && props.onConfirm && (
              <Button
                className="flex-1"
                isLoading={props.isLoading}
                label={props.confirmLabel}
                size="medium"
                variant={tone.button}
                onPress={props.onConfirm}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};
