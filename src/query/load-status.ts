import { type FetchStatus } from "@tanstack/react-query";

import { isOfflineError } from "@/supabase/request-error";

/**
 * - loading：まだ何も読めていない
 * - offline・failed：読めなかった。「記録なし」とは区別して出す
 * - ready：読めた。読み直しに失敗したときも、前に読んだものがあればこれになる
 */
export type LoadStatus = "loading" | "offline" | "failed" | "ready";

type QueryState = { data: unknown; error: Error | null; fetchStatus: FetchStatus };

/** サーバーから読むものの状態を、画面に出す4つに分ける */
export const getLoadStatus = (query: QueryState): LoadStatus => {
  if (query.data !== undefined) {
    return "ready";
  }

  // 電波がないので、読み込みが始まっていない
  if (query.fetchStatus === "paused") {
    return "offline";
  }

  if (query.error === null || query.fetchStatus === "fetching") {
    return "loading";
  }

  return isOfflineError(query.error) ? "offline" : "failed";
};
