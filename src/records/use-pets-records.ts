import { useQueries, type UseQueryResult } from "@tanstack/react-query";

import { useSession } from "@/session/session-provider";

import { type PetRecord } from "./models";
import { getRecordsQuery } from "./record-queries";
import { type RecordTable } from "./use-server-collection";

const combineResults = <T extends PetRecord>(results: UseQueryResult<readonly T[]>[]) => {
  return {
    items: results.flatMap((result) => {
      return result.data ?? [];
    }),
    /** すべてのペットの分を、一度は読めたか */
    isReady: results.every((result) => {
      return result.data !== undefined;
    }),
  };
};

/** 選んでいないペットも含めた、1種類の記録。通知の予約で使う。選んでいるペットの分は、画面で使うものと同じものを使い回す */
export const usePetsRecords = <T extends PetRecord>(table: RecordTable<T>, petIds: readonly string[]) => {
  const { account } = useSession();
  const userId = account?.userId ?? null;

  return useQueries({
    queries: petIds.map((petId) => {
      return getRecordsQuery(userId, petId, table);
    }),
    combine: combineResults<T>,
  });
};
