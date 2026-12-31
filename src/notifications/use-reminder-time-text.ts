import { useFormatters } from "@/i18n/use-formatters";

import { useNotificationSettings } from "./notification-settings-provider";

/** 予定のお知らせの時刻の表示。「当日の9:00」のように、記録の画面の説明に入れる */
export const useReminderTimeText = () => {
  const { formatTime } = useFormatters();
  const { settings } = useNotificationSettings();

  return formatTime(settings.reminderTime);
};
