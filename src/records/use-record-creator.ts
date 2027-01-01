import { randomUUID } from "expo-crypto";
import { useRef, useState } from "react";

import { useMountedRef } from "@/hooks/use-mounted-ref";
import { type SaveErrorKey } from "@/supabase/request-error";

import { type PetRecord } from "./models";
import { type RecordCollection } from "./record-collection";

/**
 * 記録の追加の画面で使う。追加できたら onAdded で次の画面へ移る。
 * 失敗したときは移らず、画面に出す文のキーを返す
 */
export const useRecordCreator = <T extends PetRecord>(
  collection: RecordCollection<T>,
  onAdded: (record: T) => void,
) => {
  // 失敗してもう一度押したときに、別の記録として増えないように、画面を開いている間は同じ ID を使う
  const [recordId] = useState(randomUUID);
  // もう保存できている内容。一緒に直す記録だけが失敗して、もう一度押したときに使う
  const addedRecordRef = useRef<T | null>(null);
  // 保存の間に自分で前の画面へ戻った人を、別の画面へ移さないため
  const isMountedRef = useMountedRef();

  /** afterSave は、一緒に直す記録があるときに渡す。そちらだけ失敗したときも、もう一度押せばやり直せる */
  const addRecord = async (record: T, afterSave?: () => Promise<SaveErrorKey | null>) => {
    const addedRecord = addedRecordRef.current;
    const errorKey = addedRecord ? await collection.update(record, addedRecord) : await collection.add(record);

    if (errorKey !== null) {
      return errorKey;
    }

    addedRecordRef.current = record;

    const afterErrorKey = afterSave ? await afterSave() : null;

    if (afterErrorKey === null && isMountedRef.current) {
      onAdded(record);
    }

    return afterErrorKey;
  };

  return { recordId, addRecord };
};
