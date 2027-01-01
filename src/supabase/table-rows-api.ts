import { supabase } from "./client";
import { createRequestError } from "./request-error";

// 同じ ID の行がもうあるときのエラー
const duplicateIdCode = "23505";

/** 1回に読める行の数。config.jsonc の max_rows と同じ。これより多くても、エラーなしで残りが欠ける */
const pageSize = 1000;

type Page<T> = { data: T[] | null; error: unknown; status: number };

/** 1000行ずつ、最後まで読む。途中で抜けや重なりが出ないように、fetchPage では並び順を必ず決める */
export const fetchAllRows = async <T>(fetchPage: (from: number, to: number) => PromiseLike<Page<T>>) => {
  const rows: T[] = [];

  for (;;) {
    const { data, error, status } = await fetchPage(rows.length, rows.length + pageSize - 1);

    if (data === null) {
      throw createRequestError(status === 0, error);
    }

    rows.push(...data);

    if (data.length < pageSize) {
      return rows;
    }
  }
};

/** ほかの端末で消された行のときも、保存できたことにしないで失敗にする */
export const updateRow = async (table: string, id: string, values: object) => {
  const { error, status } = await supabase.from(table).update(values).eq("id", id).select("id").single();

  if (error) {
    throw createRequestError(status === 0, error);
  }
};

/** 同じ ID がもうあるのは、前に押したときに保存はできて、返事だけが届かなかったとき。2つにせず、今の入力に合わせる */
export const insertRow = async (table: string, id: string, petId: string, values: object) => {
  const { error, status } = await supabase.from(table).insert({ id, pet_id: petId, ...values });

  if (error && error.code !== duplicateIdCode) {
    throw createRequestError(status === 0, error);
  }

  if (error) {
    await updateRow(table, id, values);
  }
};

/** もう消えていたときも、成功にする */
export const deleteRow = async (table: string, id: string) => {
  const { error, status } = await supabase.from(table).delete().eq("id", id);

  if (error) {
    throw createRequestError(status === 0, error);
  }
};
