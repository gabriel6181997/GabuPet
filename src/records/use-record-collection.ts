import { useState } from "react";

import { type LoadStatus } from "@/query/load-status";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";

import { type PetRecord } from "./models";

/** 1種類の記録。保存と削除は、うまくいけば null、失敗したら画面に出す文のキーを返す */
export type RecordCollection<T extends PetRecord> = {
  items: readonly T[];
  status: LoadStatus;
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
