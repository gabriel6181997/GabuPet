import { type WeightRecord } from "../models";
import { type MemoryCollection, useMemoryCollection } from "../use-record-collection";
import { useServerCollection } from "../use-server-collection";
import { weightTable } from "./weights-api";

/**
 * 体重の記録。サーバーに保存する。
 * 通院メモから作った体重だけは、元の通院メモがサーバーにないと保存できないので、通院メモと同じようにメモリーに持つ。
 * 通院メモを Supabase につないだら、このファイルを消して useServerCollection(weightTable) を直接使う
 */
export const useWeightCollection = (): MemoryCollection<WeightRecord> => {
  const saved = useServerCollection(weightTable);
  const fromVisits = useMemoryCollection<WeightRecord>();

  const isFromVisit = (recordId: string) => {
    return fromVisits.items.some((other) => {
      return other.id === recordId;
    });
  };

  // サーバーに移した直後は、少しの間だけ両方に入っている
  const visitItems = fromVisits.items.filter((record) => {
    return !saved.items.some((other) => {
      return other.id === record.id;
    });
  });

  return {
    items: [...saved.items, ...visitItems],
    status: saved.status,
    reload: saved.reload,
    add: (record) => {
      return record.vetVisitId === null ? saved.add(record) : fromVisits.add(record);
    },
    update: async (record) => {
      if (!isFromVisit(record.id)) {
        return saved.update(record);
      }

      if (record.vetVisitId !== null) {
        return fromVisits.update(record);
      }

      // 通院メモを消しても、測った体重は残す。つながりがなくなったので、サーバーに保存できる
      const errorKey = await saved.add(record);

      if (errorKey === null) {
        await fromVisits.remove(record.id);
      }

      return errorKey;
    },
    remove: (recordId) => {
      return isFromVisit(recordId) ? fromVisits.remove(recordId) : saved.remove(recordId);
    },
    removeByPet: fromVisits.removeByPet,
    replaceAll: fromVisits.replaceAll,
  };
};
