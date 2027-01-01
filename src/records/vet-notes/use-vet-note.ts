import { router } from "expo-router";
import { useState } from "react";

import { useMountedRef } from "@/hooks/use-mounted-ref";
import { type DeleteErrorKey, toDeleteErrorKey } from "@/supabase/request-error";

import { useRecords } from "../records-provider";
import { useVisitWeight } from "./use-visit-weight";
import { getVetNoteDetail, type VetNoteDetail } from "./vet-note-list";

/** 1つのカルテと、それにつないだ記録。削除したら、カルテの一覧へ移る。失敗したときは移らず、画面に出す文のキーを返す */
export const useVetNote = (noteId: string) => {
  const { vetNotes, conditions, vetVisits } = useRecords();
  const { unlinkWeight } = useVisitWeight();
  const isMountedRef = useMountedRef();
  // 削除を始めてから一覧へ移り終わるまでの間も、同じ内容を出しておく
  const [deletedDetail, setDeletedDetail] = useState<VetNoteDetail | null>(null);
  const note = vetNotes.items.find((other) => {
    return other.id === noteId;
  });
  const currentDetail = note
    ? getVetNoteDetail({ vetNotes: vetNotes.items, conditions: conditions.items, vetVisits: vetVisits.items }, note)
    : null;
  const detail = deletedDetail ?? currentDetail;

  // カルテは最後に消す。途中で失敗しても、もう一度押せば残りから続けられる
  const deleteAll = async (): Promise<DeleteErrorKey | null> => {
    for (const visit of currentDetail?.visits ?? []) {
      const errorKey = toDeleteErrorKey(await unlinkWeight(visit.id)) ?? (await vetVisits.remove(visit.id));

      if (errorKey !== null) {
        return errorKey;
      }
    }

    for (const condition of currentDetail?.conditions ?? []) {
      const errorKey = await conditions.remove(condition.id);

      if (errorKey !== null) {
        return errorKey;
      }
    }

    return vetNotes.remove(noteId);
  };

  const deleteVetNote = async () => {
    setDeletedDetail(detail);

    const errorKey = await deleteAll();

    if (errorKey !== null) {
      setDeletedDetail(null);
    } else if (isMountedRef.current) {
      router.dismissTo("/vet-notes");
    }

    return errorKey;
  };

  return { detail, deleteVetNote };
};
