import { type Href, router } from "expo-router";
import { useRef, useState } from "react";

import { useMountedRef } from "@/hooks/use-mounted-ref";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";
import { goBack } from "@/utils/go-back";

import { type PetRecord } from "./models";
import { type RecordCollection } from "./record-collection";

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

  // 画面を開いたときの記録。開いている間に読み直した記録と比べると、ほかの端末で足したものを、自分で消したと見てしまう
  const [openedRecord, setOpenedRecord] = useState(record);

  if (record !== null && record.id !== openedRecord?.id) {
    setOpenedRecord(record);
  }

  // この画面から最後に保存できた内容と、保存に失敗した内容
  const savedRecordRef = useRef<T | null>(null);
  const failedRecordRef = useRef<T | null>(null);

  /** 直す前の記録を決める。失敗した保存が途中まで届いていることがあるので、先にそれを終わらせる */
  const getPreviousRecord = async (baseRecord: T, nextRecord: T) => {
    const failedRecord = failedRecordRef.current;

    if (failedRecord?.id !== recordId || JSON.stringify(failedRecord) === JSON.stringify(nextRecord)) {
      return baseRecord;
    }

    return (await collection.update(failedRecord, baseRecord)) === null ? failedRecord : baseRecord;
  };

  /**
   * toNextRecord には、直す前の記録に入力を入れて返す関数を渡す。
   * afterSave は、一緒に直す記録があるときに渡す。そちらだけ失敗したときも、もう一度押せばやり直せる
   */
  const saveRecord = async (
    toNextRecord: (baseRecord: T) => T,
    afterSave?: (savedRecord: T) => Promise<SaveErrorKey | null>,
  ) => {
    const baseRecord = savedRecordRef.current?.id === recordId ? savedRecordRef.current : openedRecord;

    if (baseRecord === null) {
      return "error.save";
    }

    const nextRecord = toNextRecord(baseRecord);
    const previousRecord = await getPreviousRecord(baseRecord, nextRecord);
    const updateErrorKey = await collection.update(nextRecord, previousRecord);

    savedRecordRef.current = updateErrorKey === null ? nextRecord : previousRecord;
    failedRecordRef.current = updateErrorKey === null ? null : nextRecord;

    const errorKey = updateErrorKey ?? (afterSave ? await afterSave(nextRecord) : null);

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

  return {
    record,
    // ほかの端末で消されたときは、record と同じように null にする
    openedRecord: record && (openedRecord ?? record),
    saveRecord,
    deleteRecord,
  };
};
