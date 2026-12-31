import { router } from "expo-router";
import { useState } from "react";

import { useRecords } from "../records-provider";
import { useVisitWeight } from "./use-visit-weight";
import { getVetNoteDetail, type VetNoteDetail } from "./vet-note-list";

/** 1つのカルテと、それにつないだ記録。削除したら、カルテの一覧へ移る */
export const useVetNote = (noteId: string) => {
  const { vetNotes, conditions, vetVisits } = useRecords();
  const { unlinkWeight } = useVisitWeight();
  // 削除してから一覧へ移り終わるまでの間も、同じ内容を出しておく
  const [deletedDetail, setDeletedDetail] = useState<VetNoteDetail | null>(null);
  const note = vetNotes.items.find((other) => {
    return other.id === noteId;
  });
  const detail = note
    ? getVetNoteDetail({ vetNotes: vetNotes.items, conditions: conditions.items, vetVisits: vetVisits.items }, note)
    : deletedDetail;

  const deleteVetNote = () => {
    setDeletedDetail(detail);
    router.dismissTo("/vet-notes");

    for (const condition of detail?.conditions ?? []) {
      conditions.remove(condition.id);
    }

    for (const visit of detail?.visits ?? []) {
      unlinkWeight(visit.id);
      vetVisits.remove(visit.id);
    }

    vetNotes.remove(noteId);
  };

  return { detail, deleteVetNote };
};
