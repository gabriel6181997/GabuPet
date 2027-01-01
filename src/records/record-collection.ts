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
  /**
   * previous は、直す前の記録。違う所だけを保存する。省くと、今画面に出している記録と比べる。
   * 編集の画面では、開いている間に読み直しが入るので、開いたときの記録を必ず渡す
   */
  update: (record: T, previous?: T) => Promise<SaveErrorKey | null>;
  remove: (recordId: string) => Promise<DeleteErrorKey | null>;
};
