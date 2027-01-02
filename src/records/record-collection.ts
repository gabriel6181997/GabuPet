import { type LoadStatus } from "@/query/load-status";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";

import { type PetRecord, type RecordKind } from "./models";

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

/** 1種類の記録。保存と削除は、うまくいけば null、失敗したら画面に出す文のキーを返す */
export type RecordCollection<T extends PetRecord> = {
  items: readonly T[];
  status: LoadStatus;
  /** 読めなかったときに、もう一度読む */
  reload: () => void;
  add: (record: T) => Promise<SaveErrorKey | null>;
  /**
   * previous は、直す前の記録。違う所だけを保存する。省くと、今画面に出している記録と比べる。
   * 編集の画面では、開いている間に読み直しが入るので、開いたときの記録を必ず渡す
   */
  update: (record: T, previous?: T) => Promise<SaveErrorKey | null>;
  remove: (recordId: string) => Promise<DeleteErrorKey | null>;
};
