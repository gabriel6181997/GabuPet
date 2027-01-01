import { getSaveErrorKey, type SaveErrorKey } from "@/supabase/request-error";

import { type VetVisit } from "../models";
import { useRecords } from "../records-provider";
import { deleteVisitWeight, saveVisitWeight } from "../weights/visit-weight-api";

/** 通院メモの体重と、体重の記録をそろえる。通院メモのほうを元にする */
export const useVisitWeight = () => {
  const { weights } = useRecords();

  /**
   * 通院メモを保存したあとに呼ぶ。つないだ体重があるかは、端末の写しでは判断しない（古いことがある）。
   * wasAdded は、画面を開いたときに「体重の記録にも追加」がオンだったか。オフのまま触っていなければ、何も消さない
   */
  const syncWeight = async (visit: VetVisit, isAdded: boolean, wasAdded: boolean): Promise<SaveErrorKey | null> => {
    try {
      if (visit.weightKg !== null && isAdded) {
        await saveVisitWeight({
          visitId: visit.id,
          petId: visit.petId,
          weightKg: visit.weightKg,
          measuredOn: visit.visitedOn,
        });
      } else if (wasAdded) {
        await deleteVisitWeight(visit.id);
      }

      return null;
    } catch (error) {
      console.warn("通院メモの体重を、体重の記録に保存できませんでした", error);

      return getSaveErrorKey(error);
    } finally {
      // 通院メモを保存しただけでも、つないだ体重はサーバーで変わっている
      weights.reload();
    }
  };

  return { syncWeight };
};
