export type ReminderType = "vaccines" | "preventives" | "treatments" | "grooming" | "vetVisit";

export type NotificationSettings = {
  /** お知らせの種類ごとの、オン・オフ */
  enabled: Record<ReminderType, boolean>;
  /** 予定のお知らせの時刻。治療薬は、お薬ごとに登録した時刻に知らせるので使わない */
  reminderTime: string;
};

/** 変えたところだけを持つ */
export type NotificationSettingsChange = {
  enabled?: Partial<Record<ReminderType, boolean>>;
  reminderTime?: string;
};

/** データベースの初期値と同じ */
export const initialSettings: NotificationSettings = {
  enabled: { vaccines: true, preventives: true, treatments: true, grooming: true, vetVisit: true },
  reminderTime: "09:00",
};

export const applySettingsChange = (
  settings: NotificationSettings,
  change: NotificationSettingsChange,
): NotificationSettings => {
  return {
    enabled: { ...settings.enabled, ...change.enabled },
    reminderTime: change.reminderTime ?? settings.reminderTime,
  };
};
