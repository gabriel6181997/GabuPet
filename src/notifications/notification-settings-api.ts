import { supabase } from "@/supabase/client";
import { sendRequest } from "@/supabase/table-rows-api";

import { initialSettings, type NotificationSettings, type NotificationSettingsChange } from "./notification-settings";

type SettingsRow = {
  vaccine_enabled: boolean;
  preventive_enabled: boolean;
  treatment_enabled: boolean;
  grooming_enabled: boolean;
  vet_visit_enabled: boolean;
  reminder_time: string;
};

const table = "notification_settings";

export const fetchNotificationSettings = async (userId: string): Promise<NotificationSettings> => {
  const row = await sendRequest(
    supabase
      .from(table)
      .select(
        "vaccine_enabled, preventive_enabled, treatment_enabled, grooming_enabled, vet_visit_enabled, reminder_time",
      )
      .eq("user_id", userId)
      .maybeSingle<SettingsRow>(),
  );

  if (row === null) {
    return initialSettings;
  }

  return {
    enabled: {
      vaccines: row.vaccine_enabled,
      preventives: row.preventive_enabled,
      treatments: row.treatment_enabled,
      grooming: row.grooming_enabled,
      vetVisit: row.vet_visit_enabled,
    },
    // データベースからは 09:00:00 の形で返る
    reminderTime: row.reminder_time.slice(0, 5),
  };
};

/** 変えた項目だけを保存する。ほかの端末で変えた項目を、古い内容に戻さないため。undefined の項目は送られない */
export const saveNotificationSettings = (userId: string, change: NotificationSettingsChange) => {
  return sendRequest(
    supabase.from(table).upsert(
      {
        user_id: userId,
        vaccine_enabled: change.enabled?.vaccines,
        preventive_enabled: change.enabled?.preventives,
        treatment_enabled: change.enabled?.treatments,
        grooming_enabled: change.enabled?.grooming,
        vet_visit_enabled: change.enabled?.vetVisit,
        reminder_time: change.reminderTime,
      },
      { onConflict: "user_id" },
    ),
  );
};
