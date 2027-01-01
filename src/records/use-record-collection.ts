import { useState } from "react";

import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";

import { type PetRecord } from "./models";

/**
 * - loading：まだ何も読めていない
 * - offline・failed：読めなかった。「記録なし」とは区別して出す
 * - ready：読めた。読み直しに失敗したときも、前に読んだ記録があればこれになる
 */
export type RecordStatus = "loading" | "offline" | "failed" | "ready";

/** 1種類の記録。保存と削除は、うまくいけば null、失敗したら画面に出す文のキーを返す */
export type RecordCollection<T extends PetRecord> = {
  items: readonly T[];
  status: RecordStatus;
  /** 読めなかったときに、もう一度読む */
  reload: () => void;
  add: (record: T) => Promise<SaveErrorKey | null>;
  update: (record: T) => Promise<SaveErrorKey | null>;
  remove: (recordId: string) => Promise<DeleteErrorKey | null>;
};

export type MemoryCollection<T extends PetRecord> = RecordCollection<T> & {
  removeByPet: (petId: string) => void;
  replaceAll: (records: readonly T[]) => void;
};

/** まだ Supabase につないでいない記録の入れ物。アプリを開き直すと消える */
export const useMemoryCollection = <T extends PetRecord>(): MemoryCollection<T> => {
  const [items, setItems] = useState<readonly T[]>([]);

  return {
    items,
    status: "ready",
    reload: () => {
      // メモリーにあるので、読み直すものがない
    },
    add: async (record) => {
      setItems((current) => {
        return [...current, record];
      });

      return null;
    },
    update: async (record) => {
      setItems((current) => {
        return current.map((other) => {
          return other.id === record.id ? record : other;
        });
      });

      return null;
    },
    remove: async (recordId) => {
      setItems((current) => {
        return current.filter((other) => {
          return other.id !== recordId;
        });
      });

      return null;
    },
    removeByPet: (petId) => {
      setItems((current) => {
        return current.filter((other) => {
          return other.petId !== petId;
        });
      });
    },
    replaceAll: setItems,
  };
};
