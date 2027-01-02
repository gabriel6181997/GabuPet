import { queryOptions, skipToken } from "@tanstack/react-query";

import { queryClient } from "@/query/query-client";

import { type AllRecords, type PetRecord } from "./models";
import { type RecordTable } from "./use-server-collection";

export type RecordKind = keyof AllRecords;

const recordsKey = "records";

/** 読んだ記録に付ける名前。だれの・どのペットの・どの種類かで分ける */
export const getRecordsKey = (userId: string | null, petId: string | null, kind: RecordKind) => {
  return [recordsKey, userId, petId, kind] as const;
};

/** 1匹のペットの、1種類の記録を読む。どこで使っても、同じ記録を使い回す */
export const getRecordsQuery = <T extends PetRecord>(
  userId: string | null,
  petId: string | null,
  table: RecordTable<T>,
) => {
  return queryOptions({
    queryKey: getRecordsKey(userId, petId, table.kind),
    queryFn:
      userId === null || petId === null
        ? skipToken
        : () => {
            return table.fetchByPet(petId);
          },
  });
};

/** 削除したペットの記録を、端末の写しからも消す */
export const removePetQueries = (userId: string, petId: string) => {
  const queryKey = [recordsKey, userId, petId];

  void queryClient.cancelQueries({ queryKey });
  queryClient.removeQueries({ queryKey });
};

/** 今いるペットのほかの記録を、端末の写しから消す。ほかの端末で削除したペットの記録を残さないため */
export const keepPetQueries = (userId: string, petIds: readonly string[]) => {
  const queries = queryClient.getQueryCache().findAll({ queryKey: [recordsKey, userId] });

  queries.forEach((query) => {
    const petId = query.queryKey[2];

    if (typeof petId === "string" && !petIds.includes(petId)) {
      removePetQueries(userId, petId);
    }
  });
};
