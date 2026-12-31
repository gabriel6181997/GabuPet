import { useState } from "react";

import { type PetRecord } from "./models";

export type RecordCollection<T extends PetRecord> = {
  items: readonly T[];
  add: (record: T) => void;
  update: (record: T) => void;
  remove: (recordId: string) => void;
  removeByPet: (petId: string) => void;
  replaceAll: (records: readonly T[]) => void;
};

/** 1種類の記録の入れ物 */
export const useRecordCollection = <T extends PetRecord>(): RecordCollection<T> => {
  const [items, setItems] = useState<readonly T[]>([]);

  return {
    items,
    add: (record) => {
      setItems((current) => {
        return [...current, record];
      });
    },
    update: (record) => {
      setItems((current) => {
        return current.map((other) => {
          return other.id === record.id ? record : other;
        });
      });
    },
    remove: (recordId) => {
      setItems((current) => {
        return current.filter((other) => {
          return other.id !== recordId;
        });
      });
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
