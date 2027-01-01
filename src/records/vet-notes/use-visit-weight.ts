import { randomUUID } from "expo-crypto";

import { type SaveErrorKey, toSaveErrorKey } from "@/supabase/request-error";

import { type VetVisit } from "../models";
import { useRecords } from "../records-provider";

/** 通院メモの体重と、体重の記録をそろえる。通院メモのほうを元にする。体重の記録（weights）を読み終えてから使う */
export const useVisitWeight = () => {
  const { weights } = useRecords();

  const findLinkedWeight = (visitId: string) => {
    return weights.items.find((record) => {
      return record.vetVisitId === visitId;
    });
  };

  return {
    hasLinkedWeight: (visitId: string) => {
      return findLinkedWeight(visitId) !== undefined;
    },
    /** 通院メモを保存したときに呼ぶ */
    syncWeight: async (visit: VetVisit, isAddedToWeights: boolean): Promise<SaveErrorKey | null> => {
      const linked = findLinkedWeight(visit.id);

      if (visit.weightKg === null || !isAddedToWeights) {
        return linked ? toSaveErrorKey(await weights.remove(linked.id)) : null;
      }

      const values = { weightKg: visit.weightKg, measuredOn: visit.visitedOn };

      return linked
        ? weights.update({ ...linked, ...values })
        : weights.add({ ...values, id: randomUUID(), petId: visit.petId, notes: null, vetVisitId: visit.id });
    },
    /** 通院メモを消すときに呼ぶ。測った体重は残し、つながりだけ外す */
    unlinkWeight: async (visitId: string): Promise<SaveErrorKey | null> => {
      const linked = findLinkedWeight(visitId);

      return linked ? weights.update({ ...linked, vetVisitId: null }) : null;
    },
  };
};
