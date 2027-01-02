import {
  addNotificationResponseReceivedListener,
  clearLastNotificationResponse,
  getLastNotificationResponse,
  type NotificationResponse,
} from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useEffectEvent, useRef } from "react";
import { Platform } from "react-native";

import { usePets } from "@/pets/pet-provider";

import { getReminderHref, type ReminderLink } from "./reminder-link";

/** 通知を押したら、その予定の画面を開く。ほかのペットの予定なら、ペットも切り替える。ログインしたあとの画面で使う */
export const useOpenReminder = () => {
  const { pets, selectedPet, selectPet } = usePets();
  const openedIdRef = useRef<string | null>(null);

  const openReminder = useEffectEvent((response: NotificationResponse) => {
    const { content, identifier } = response.notification.request;
    const link = content.data as Partial<ReminderLink>;

    // 次に開いたときに、同じ画面がまた開かないようにする
    clearLastNotificationResponse();

    // 閉じていたアプリを通知から開いたときは、下の2つの両方から届くことがある
    if (openedIdRef.current === identifier) {
      return;
    }

    openedIdRef.current = identifier;

    const pet = pets.find((other) => {
      return other.id === link.petId;
    });

    // 削除したペットや、前にログインしていた人のペットの通知
    if (!pet || link.type === undefined) {
      return;
    }

    if (pet.id !== selectedPet?.id) {
      // 前のペットの記録の画面が下に残らないように、ホームまで戻ってから開く
      router.dismissTo("/");
      selectPet(pet.id);
    }

    router.push(getReminderHref({ petId: pet.id, type: link.type, vetNoteId: link.vetNoteId ?? null }));
  });

  useEffect(() => {
    // Web 版には通知がない
    if (Platform.OS === "web") {
      return;
    }

    const lastResponse = getLastNotificationResponse();

    if (lastResponse) {
      openReminder(lastResponse);
    }

    const subscription = addNotificationResponseReceivedListener((response) => {
      openReminder(response);
    });

    return () => {
      subscription.remove();
    };
  }, []);
};
