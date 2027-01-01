import { type Href, router } from "expo-router";
import { useState } from "react";

import { useMountedRef } from "@/hooks/use-mounted-ref";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";
import { goBack } from "@/utils/go-back";

import { type PetRecord } from "./models";
import { type RecordCollection } from "./use-record-collection";

/**
 * 記録の編集の画面で使う。保存したら1つ前へ、削除したら一覧へ移る。
 * 失敗したときは移らず、画面に出す文のキーを返す
 */
export const useRecordEditor = <T extends PetRecord>(
  collection: RecordCollection<T>,
  recordId: string,
  listHref: Href,
) => {
  // 保存の間に自分で前の画面へ戻った人を、さらに前の画面へ戻さないため
  const isMountedRef = useMountedRef();
  // 削除してから一覧へ移り終わるまでの間も、同じ内容を出しておく
  const [deletedRecord, setDeletedRecord] = useState<T | null>(null);
  const record =
    collection.items.find((other) => {
      return other.id === recordId;
    }) ?? deletedRecord;

  /** afterSave は、一緒に直す記録があるときに渡す。そちらだけ失敗したときも、もう一度押せばやり直せる */
  const saveRecord = async (nextRecord: T, afterSave?: () => Promise<SaveErrorKey | null>) => {
    const errorKey = (await collection.update(nextRecord)) ?? (afterSave ? await afterSave() : null);

    if (errorKey === null && isMountedRef.current) {
      goBack();
    }

    return errorKey;
  };

  const deleteRecord = async (beforeDelete?: () => Promise<DeleteErrorKey | null>) => {
    setDeletedRecord(record);

    const errorKey = (beforeDelete ? await beforeDelete() : null) ?? (await collection.remove(recordId));

    if (errorKey === null && isMountedRef.current) {
      router.dismissTo(listHref);
    }

    return errorKey;
  };

  return { record, saveRecord, deleteRecord };
};
