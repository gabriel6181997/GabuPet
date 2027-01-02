import { useEffect, useEffectEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppState } from "react-native";

import { usePets } from "@/pets/pet-provider";
import { groomingTable } from "@/records/groomings/groomings-api";
import { preventiveTable } from "@/records/medicines/preventives-api";
import { treatmentTable } from "@/records/medicines/treatments-api";
import { usePetsRecords } from "@/records/use-pets-records";
import { vaccineTable } from "@/records/vaccines/vaccines-api";
import { visitTable } from "@/records/vet-notes/visits-api";
import { useSession } from "@/session/session-provider";

import { createReminderLink } from "./reminder-link";
import { createReminders, type Reminder } from "./reminder-plan";
import { type ScheduledReminder, scheduleReminders } from "./reminder-scheduler";
import { useSavedNotificationSettings } from "./use-notification-settings";
import { useReminderText } from "./use-reminder-text";

const noPetIds: readonly string[] = [];

const getReminderId = (reminder: Reminder) => {
  const slot = reminder.type === "treatments" ? reminder.slot : "";

  return [reminder.type, reminder.recordId, slot, reminder.remindAt.getTime()].join(":");
};

/**
 * すべてのペットの記録と通知の設定から、端末の予約をそろえる。画面には何も出さない。
 * アプリを開いたとき・戻ったとき、記録・設定・言語・ペットの名前が変わったときに動く
 */
export const ReminderSync = () => {
  const { t } = useTranslation();
  const { stage } = useSession();
  const { pets } = usePets();
  const { data: settings } = useSavedNotificationSettings();
  const getReminderText = useReminderText();
  const [activeCount, setActiveCount] = useState(0);
  const isReady = stage === "ready";
  const petIds = isReady
    ? pets.map((pet) => {
        return pet.id;
      })
    : noPetIds;
  const vaccines = usePetsRecords(vaccineTable, petIds);
  const preventives = usePetsRecords(preventiveTable, petIds);
  const treatments = usePetsRecords(treatmentTable, petIds);
  const groomings = usePetsRecords(groomingTable, petIds);
  const vetVisits = usePetsRecords(visitTable, petIds);
  // 読めていない記録があるまま入れ直すと、そのお知らせを消してしまう。そろうまで、前の予約を残す
  const hasLoaded =
    settings !== undefined &&
    [vaccines, preventives, treatments, groomings, vetVisits].every((collection) => {
      return collection.isReady;
    });

  // 開いたまま何日もたつと、予約したお薬の分がなくなる。戻ってきたときに続きを入れる
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setActiveCount((count) => {
          return count + 1;
        });
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const syncReminders = useEffectEvent(() => {
    // 最後のペットを削除したとき
    if (stage === "onboarding" && pets.length === 0) {
      scheduleReminders([]);

      return;
    }

    if (!isReady || !hasLoaded) {
      return;
    }

    const reminders = createReminders(
      pets,
      {
        vaccines: vaccines.items,
        preventives: preventives.items,
        treatments: treatments.items,
        groomings: groomings.items,
        vetVisits: vetVisits.items,
      },
      settings,
      new Date(),
    );

    scheduleReminders(
      reminders.map((reminder): ScheduledReminder => {
        const pet = pets.find((other) => {
          return other.id === reminder.petId;
        });

        return {
          id: getReminderId(reminder),
          title: pet?.name ?? "GabuPet",
          body: getReminderText(reminder),
          link: createReminderLink(reminder),
          remindAt: reminder.remindAt,
          isExact: reminder.type === "treatments",
          channelName: t("notifications.treatments"),
        };
      }),
    );
  });

  useEffect(() => {
    syncReminders();
  }, [
    stage,
    hasLoaded,
    pets,
    vaccines.items,
    preventives.items,
    treatments.items,
    groomings.items,
    vetVisits.items,
    settings,
    // 言語を変えると t が変わる
    t,
    activeCount,
  ]);

  return null;
};
