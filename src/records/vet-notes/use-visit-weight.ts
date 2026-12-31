import { randomUUID } from "expo-crypto";

import { type VetVisit } from "../models";
import { useRecords } from "../records-provider";

/** 通院メモの体重と、体重の記録をそろえる。通院メモのほうを元にする */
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
    syncWeight: (visit: VetVisit, isAddedToWeights: boolean) => {
      const linked = findLinkedWeight(visit.id);

      if (visit.weightKg === null || !isAddedToWeights) {
        if (linked) {
          weights.remove(linked.id);
        }

        return;
      }

      const values = { weightKg: visit.weightKg, measuredOn: visit.visitedOn };

      if (linked) {
        weights.update({ ...linked, ...values });
      } else {
        weights.add({ ...values, id: randomUUID(), petId: visit.petId, notes: null, vetVisitId: visit.id });
      }
    },
    /** 通院メモを消すときに呼ぶ。測った体重は残し、つながりだけ外す */
    unlinkWeight: (visitId: string) => {
      const linked = findLinkedWeight(visitId);

      if (linked) {
        weights.update({ ...linked, vetVisitId: null });
      }
    },
  };
};
