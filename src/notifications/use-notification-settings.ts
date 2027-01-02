import { skipToken, useMutation, useMutationState, useQuery } from "@tanstack/react-query";

import { getLoadStatus } from "@/query/load-status";
import { queryClient } from "@/query/query-client";
import { markSaved } from "@/session/last-saved-query";
import { useSession } from "@/session/session-provider";
import { getSaveErrorKey } from "@/supabase/request-error";

import {
  applySettingsChange,
  initialSettings,
  type NotificationSettings,
  type NotificationSettingsChange,
  type ReminderType,
} from "./notification-settings";
import { fetchNotificationSettings, saveNotificationSettings } from "./notification-settings-api";

const settingsKey = "notificationSettings";

const getSettingsKey = (userId: string | null) => {
  return [settingsKey, userId] as const;
};

/** サーバーに保存してある通知の設定。まだ一度も読めていないときは undefined */
export const useSavedNotificationSettings = () => {
  const { account } = useSession();
  const userId = account?.userId ?? null;

  return useQuery({
    queryKey: getSettingsKey(userId),
    queryFn:
      userId === null
        ? skipToken
        : () => {
            return fetchNotificationSettings(userId);
          },
  });
};

/**
 * 通知の設定の、読み込みと保存。スイッチはすぐに動かし、保存できなかったときだけ元に戻す。
 * 保存の途中の変更は、読み込んだ設定に重ねて出す
 */
export const useNotificationSettings = () => {
  const { account } = useSession();
  const userId = account?.userId ?? null;
  const { data, error, fetchStatus, refetch } = useSavedNotificationSettings();
  const mutationKey = getSettingsKey(userId);
  const savingChanges = useMutationState({
    filters: { mutationKey, status: "pending" },
    select: (mutation) => {
      return mutation.state.variables as NotificationSettingsChange;
    },
  });
  const { error: saveError, mutate } = useMutation({
    mutationKey,
    // 続けて押したときに、押した順に1つずつ保存する
    scope: { id: settingsKey },
    // 初めの設定では、電波がないと戻るまで待ち続ける。待たずに失敗を出す
    networkMode: "always",
    mutationFn: async (change: NotificationSettingsChange) => {
      if (userId !== null) {
        await saveNotificationSettings(userId, change);
      }
    },
    onMutate: () => {
      // 保存の前に始まった読み込みが、あとから古い内容で上書きしないようにする
      return queryClient.cancelQueries({ queryKey: getSettingsKey(userId) });
    },
    onSuccess: (_result, change) => {
      queryClient.setQueryData<NotificationSettings>(getSettingsKey(userId), (current) => {
        return current && applySettingsChange(current, change);
      });
      markSaved(userId);
    },
    onError: (mutationError) => {
      console.warn("通知の設定を保存できませんでした", mutationError);
      // 返事だけが届かなかったときは、保存できている
      void queryClient.invalidateQueries({ queryKey: getSettingsKey(userId) });
    },
  });

  return {
    settings: savingChanges.reduce(applySettingsChange, data ?? initialSettings),
    status: getLoadStatus({ data, error, fetchStatus }),
    reload: () => {
      void refetch();
    },
    /** 保存できなかったときに、画面に出す文のキー */
    saveErrorKey: saveError && getSaveErrorKey(saveError),
    setReminderEnabled: (type: ReminderType, isEnabled: boolean) => {
      mutate({ enabled: { [type]: isEnabled } });
    },
    setReminderTime: (reminderTime: string) => {
      mutate({ reminderTime });
    },
  };
};
