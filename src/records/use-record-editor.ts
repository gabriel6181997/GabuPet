import { type Href, router } from "expo-router";
import { useState } from "react";

import { goBack } from "@/utils/go-back";

import { type PetRecord } from "./models";
import { type RecordCollection } from "./use-record-collection";

/** 記録の編集の画面で使う。保存したら1つ前へ、削除したら一覧へ移る */
export const useRecordEditor = <T extends PetRecord>(
  collection: RecordCollection<T>,
  recordId: string,
  listHref: Href,
) => {
  // 削除してから一覧へ移り終わるまでの間も、同じ内容を出しておく
  const [deletedRecord, setDeletedRecord] = useState<T | null>(null);
  const record =
    collection.items.find((other) => {
      return other.id === recordId;
    }) ?? deletedRecord;

  const saveRecord = (nextRecord: T) => {
    collection.update(nextRecord);
    goBack();
  };

  const deleteRecord = () => {
    setDeletedRecord(record);
    router.dismissTo(listHref);
    collection.remove(recordId);
  };

  return { record, saveRecord, deleteRecord };
};
