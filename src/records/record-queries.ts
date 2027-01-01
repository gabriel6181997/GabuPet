import { queryClient } from "@/query/query-client";

import { type AllRecords } from "./models";

export type RecordKind = keyof AllRecords;

const recordsKey = "records";

/** 読んだ記録に付ける名前。だれの・どのペットの・どの種類かで分ける */
export const getRecordsKey = (userId: string | null, petId: string | null, kind: RecordKind) => {
  return [recordsKey, userId, petId, kind] as const;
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
