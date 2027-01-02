import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Linking, View } from "react-native";

import { ExactAlarmRow } from "@/components/notifications/exact-alarm-row";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorMessage } from "@/components/ui/error-message";
import { ErrorState } from "@/components/ui/error-state";
import { GroupTitle } from "@/components/ui/group-title";
import { MenuList } from "@/components/ui/menu-list";
import { MenuRow } from "@/components/ui/menu-row";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TimePicker } from "@/components/ui/time-picker/time-picker";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { useNotificationSettings } from "@/notifications/use-notification-settings";
import { usePermissionGuide } from "@/notifications/use-permission-guide";
import { useReminderTimeText } from "@/notifications/use-reminder-time-text";

const reminders = [
  { type: "vaccines", descriptionKey: "notifications.weekBeforeDue", icon: "vaccine", tone: "green" },
  { type: "preventives", descriptionKey: "notifications.onDueDate", icon: "medicine", tone: "medicine" },
  { type: "treatments", descriptionKey: "notifications.atSetTimes", icon: "clock", tone: "medicine" },
  { type: "grooming", descriptionKey: "notifications.onNextDueDate", icon: "scissors", tone: "grooming" },
  { type: "vetVisit", descriptionKey: "notifications.dayBeforeVisit", icon: "stethoscope", tone: "green" },
] as const;

const NotificationsScreen = () => {
  const { t } = useTranslation();
  const { settings, status, reload, saveErrorKey, setReminderEnabled, setReminderTime } = useNotificationSettings();
  const reminderTimeText = useReminderTimeText();
  const { isGuideVisible, checkPermission, closeGuide } = usePermissionGuide();
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);

  const handleTimePress = () => {
    setIsTimePickerOpen(true);
  };

  const handleTimeSelect = (time: string) => {
    setIsTimePickerOpen(false);
    setReminderTime(time);
  };

  const handleTimeClose = () => {
    setIsTimePickerOpen(false);
  };

  const handleGuideClose = () => {
    closeGuide();
  };

  const handleOpenSettings = () => {
    closeGuide();
    void Linking.openSettings();
  };

  const handleRetry = () => {
    reload();
  };

  // 読めていないのに、初めの設定を今の設定のように見せない
  if (status !== "ready") {
    return (
      <Screen header={<ScreenHeader title={t("notifications.title")} />}>
        {status === "loading" ? (
          <View className="items-center py-10">
            <ActivityIndicator colorClassName="accent-primary" size="large" />
          </View>
        ) : (
          <ErrorState kind={status === "offline" ? "offline" : "load"} onRetry={handleRetry} />
        )}
      </Screen>
    );
  }

  return (
    <>
      <Screen header={<ScreenHeader title={t("notifications.title")} />}>
        <GroupTitle title={t("notifications.remindAbout")} />
        <MenuList>
          {reminders.map((reminder) => {
            const title = t(`notifications.${reminder.type}`);

            const handleChange = (isOn: boolean) => {
              setReminderEnabled(reminder.type, isOn);

              if (isOn) {
                void checkPermission();
              }
            };

            return (
              <MenuRow
                key={reminder.type}
                description={t(reminder.descriptionKey)}
                icon={reminder.icon}
                title={title}
                tone={reminder.tone}
                trailing={
                  <ToggleSwitch
                    accessibilityLabel={title}
                    isOn={settings.enabled[reminder.type]}
                    onChange={handleChange}
                  />
                }
              />
            );
          })}
        </MenuList>
        <GroupTitle title={t("notifications.time")} />
        <MenuList>
          <MenuRow
            description={reminderTimeText}
            icon="bell"
            title={t("notifications.reminderTime")}
            tone="bell"
            onPress={handleTimePress}
          />
        </MenuList>
        {saveErrorKey !== null && <ErrorMessage message={t(saveErrorKey)} />}
        {settings.enabled.treatments && <ExactAlarmRow />}
        <Paragraph text={t("notifications.treatmentNote")} variant="note" />
      </Screen>
      {isTimePickerOpen && (
        <TimePicker
          title={t("notifications.reminderTime")}
          value={settings.reminderTime}
          onClose={handleTimeClose}
          onSelect={handleTimeSelect}
        />
      )}
      <ConfirmDialog
        body={t("dialog.notificationsOffBody")}
        confirmLabel={t("dialog.openSettings")}
        icon="bellOff"
        isVisible={isGuideVisible}
        title={t("dialog.notificationsOffTitle")}
        onCancel={handleGuideClose}
        onConfirm={handleOpenSettings}
      />
    </>
  );
};

export default NotificationsScreen;
