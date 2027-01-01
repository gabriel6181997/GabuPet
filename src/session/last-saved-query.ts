import { queryClient } from "@/query/query-client";

export const getLastSavedKey = (userId: string | null) => {
  return ["lastSavedAt", userId] as const;
};

/** 記録を保存したときに呼ぶ。電波がなくなってからアカウントの画面を開いても、古い日時を出さないようにする */
export const markSaved = (userId: string | null) => {
  // まだ読んでいないときと、保存の間にログアウトしたときは、何もしない
  queryClient.setQueryData<string | null>(getLastSavedKey(userId), (current) => {
    return current === undefined ? undefined : new Date().toISOString();
  });
};
