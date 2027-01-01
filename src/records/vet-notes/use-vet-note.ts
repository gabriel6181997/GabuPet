import { router } from "expo-router";
import { useState } from "react";

import { useMountedRef } from "@/hooks/use-mounted-ref";

import { useRecords } from "../records-provider";
import { getVetNoteDetail, type VetNoteDetail } from "./vet-note-list";

/** 1つのカルテと、それにつないだ記録。削除したら、カルテの一覧へ移る。失敗したときは移らず、画面に出す文のキーを返す */
export const useVetNote = (noteId: string) => {
  const { vetNotes, conditions, vetVisits, weights } = useRecords();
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

  const deleteVetNote = async () => {
    setDeletedDetail(detail);

    const errorKey = await vetNotes.remove(noteId);

    if (errorKey !== null) {
      setDeletedDetail(null);

      return errorKey;
    }

    // カルテにつないだ記録は、サーバーで一緒に消えている。通院メモから作った体重は残り、つながりだけが外れている
    conditions.reload();
    vetVisits.reload();
    weights.reload();

    if (isMountedRef.current) {
      router.dismissTo("/vet-notes");
    }

    return null;
  };

  return { detail, deleteVetNote };
};
