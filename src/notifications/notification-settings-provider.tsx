import { createContext, type PropsWithChildren, use, useState } from "react";

export type ReminderType = "vaccines" | "preventives" | "treatments" | "grooming" | "vetVisit";

type NotificationSettings = {
  /** お知らせの種類ごとの、オン・オフ */
  enabled: Record<ReminderType, boolean>;
  /** 予定のお知らせの時刻。治療薬は、お薬ごとに登録した時刻に知らせるので使わない */
  reminderTime: string;
};

type NotificationSettingsContextValue = {
  settings: NotificationSettings;
  setReminderEnabled: (type: ReminderType, isEnabled: boolean) => void;
  setReminderTime: (time: string) => void;
  resetSettings: () => void;
};

const initialSettings: NotificationSettings = {
  enabled: { vaccines: true, preventives: true, treatments: true, grooming: true, vetVisit: true },
  reminderTime: "09:00",
};

const NotificationSettingsContext = createContext<NotificationSettingsContextValue | null>(null);

/** 通知の設定を持つ。Supabase につなぐまでの仮の状態で、アプリを開き直すと元に戻る。通知の予約もまだしない */
export const NotificationSettingsProvider = (props: PropsWithChildren) => {
  const [settings, setSettings] = useState(initialSettings);

  const setReminderEnabled = (type: ReminderType, isEnabled: boolean) => {
    setSettings({ ...settings, enabled: { ...settings.enabled, [type]: isEnabled } });
  };

  const setReminderTime = (reminderTime: string) => {
    setSettings({ ...settings, reminderTime });
  };

  const resetSettings = () => {
    setSettings(initialSettings);
  };

  return (
    <NotificationSettingsContext value={{ settings, setReminderEnabled, setReminderTime, resetSettings }}>
      {props.children}
    </NotificationSettingsContext>
  );
};

export const useNotificationSettings = () => {
  const context = use(NotificationSettingsContext);

  if (!context) {
    throw new Error("useNotificationSettings は NotificationSettingsProvider の中で使ってください");
  }

  return context;
};
