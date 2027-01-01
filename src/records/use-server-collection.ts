import { skipToken, useQuery } from "@tanstack/react-query";

import { usePets } from "@/pets/pet-provider";
import { getLoadStatus } from "@/query/load-status";
import { queryClient } from "@/query/query-client";
import { markSaved } from "@/session/last-saved-query";
import { useSession } from "@/session/session-provider";
import { getDeleteErrorKey, getSaveErrorKey } from "@/supabase/request-error";

import { type PetRecord } from "./models";
import { type RecordCollection } from "./record-collection";
import { getRecordsKey, type RecordKind } from "./record-queries";

/** 1種類の記録の、サーバーでの読み書き。〜-api.ts に書く */
export type RecordTable<T extends PetRecord> = {
  kind: RecordKind;
  /** そのペットの記録をすべて読む。必ず pet_id で絞る */
  fetchByPet: (petId: string) => Promise<readonly T[]>;
  create: (record: T) => Promise<unknown>;
  /** previous は、直す前の記録。違う所だけを保存する */
  update: (record: T, previous: T | null) => Promise<void>;
  remove: (recordId: string) => Promise<void>;
};

const noItems: readonly never[] = [];

/** 直した項目だけを、今の記録に入れる。直している間に読み直した内容（差し替えた写真など）を、古いものに戻さないため */
const applyEdits = <T extends PetRecord>(current: T, next: T, previous: T): T => {
  const editedEntries = Object.entries(next).filter(([key, value]) => {
    return JSON.stringify(value) !== JSON.stringify(previous[key as keyof T]);
  });

  return { ...current, ...Object.fromEntries(editedEntries) };
};

/** サーバーに保存する記録。選んでいるペットの分だけを持つ */
export const useServerCollection = <T extends PetRecord>(table: RecordTable<T>): RecordCollection<T> => {
  const { account } = useSession();
  const { selectedPet } = usePets();
  const userId = account?.userId ?? null;
  const petId = selectedPet?.id ?? null;
  const { data, error, fetchStatus, refetch } = useQuery({
    queryKey: getRecordsKey(userId, petId, table.kind),
    queryFn:
      userId === null || petId === null
        ? skipToken
        : () => {
            return table.fetchByPet(petId);
          },
  });

  /** 保存できた内容を画面に出し、サーバーからも読み直す */
  const applyChange = async (changedPetId: string | null, change: (items: readonly T[]) => readonly T[]) => {
    const queryKey = getRecordsKey(userId, changedPetId, table.kind);

    // 保存の前に始まった読み込みが、あとから古い内容で上書きしないようにする
    await queryClient.cancelQueries({ queryKey });

    // まだ読めていないときは何もしない。保存した1件だけを入れると、ほかの記録が消えたように見える。
    // 保存の間にログアウトしたときも、ここで止まり、前の人の記録が端末に戻らない
    queryClient.setQueryData<readonly T[]>(queryKey, (items) => {
      return items === undefined ? undefined : change(items);
    });

    void queryClient.invalidateQueries({ queryKey });
  };

  return {
    items: data ?? noItems,
    status: getLoadStatus({ data, error, fetchStatus }),
    reload: () => {
      void refetch();
    },
    add: async (record) => {
      try {
        await table.create(record);
      } catch (createError) {
        console.warn("記録を追加できませんでした", createError);

        // 返事だけが届かなかったときや、ほかの端末で同じ日の記録をつけていたときは、もうサーバーにある。
        // 古い表示のまま何度押しても失敗しないように、読み直す
        void queryClient.invalidateQueries({ queryKey: getRecordsKey(userId, record.petId, table.kind) });

        return getSaveErrorKey(createError);
      }

      markSaved(userId);
      await applyChange(record.petId, (items) => {
        // 読み直した記録に、もう入っていることがある
        const others = items.filter((other) => {
          return other.id !== record.id;
        });

        return [...others, record];
      });

      return null;
    },
    update: async (record, previousRecord) => {
      const previous =
        previousRecord ??
        data?.find((other) => {
          return other.id === record.id;
        }) ??
        null;

      try {
        await table.update(record, previous);
      } catch (updateError) {
        console.warn("記録を保存できませんでした", updateError);

        // ほかの端末で消された記録かもしれない。一覧に残り続けないように、読み直す
        void queryClient.invalidateQueries({ queryKey: getRecordsKey(userId, record.petId, table.kind) });

        return getSaveErrorKey(updateError);
      }

      markSaved(userId);
      await applyChange(record.petId, (items) => {
        return items.map((other) => {
          if (other.id !== record.id) {
            return other;
          }

          return previous ? applyEdits(other, record, previous) : record;
        });
      });

      return null;
    },
    remove: async (recordId) => {
      try {
        await table.remove(recordId);
      } catch (removeError) {
        console.warn("記録を削除できませんでした", removeError);

        return getDeleteErrorKey(removeError);
      }

      await applyChange(petId, (items) => {
        return items.filter((other) => {
          return other.id !== recordId;
        });
      });

      return null;
    },
  };
};
