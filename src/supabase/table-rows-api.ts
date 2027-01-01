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

/** 1つの要求を送る。うまくいかなければエラーを投げる */
export const sendRequest = async <T>(request: PromiseLike<{ data: T; error: unknown; status: number }>) => {
  const { data, error, status } = await request;

  if (error) {
    throw createRequestError(status === 0, error);
  }

  return data;
};

/** ほかの端末で消された行のときも、保存できたことにしないで失敗にする */
export const updateRow = async (table: string, id: string, values: object) => {
  const { error, status } = await supabase.from(table).update(values).eq("id", id).select("id").single();

  if (error) {
    throw createRequestError(status === 0, error);
  }
};

/** 変わった項目だけを保存する。ほかの端末で直した名前などを、古い内容に戻さないため */
export const updateChangedRow = async (table: string, id: string, values: object, previousValues: object | null) => {
  const previousEntries = new Map<string, unknown>(Object.entries(previousValues ?? {}));
  const changedEntries = Object.entries(values).filter(([column, value]) => {
    return !previousEntries.has(column) || previousEntries.get(column) !== value;
  });

  if (changedEntries.length > 0) {
    await updateRow(table, id, Object.fromEntries(changedEntries));
  }
};

/**
 * 同じ ID がもうあるのは、前に押したときに保存はできて、返事だけが届かなかったとき。2つにせず、今の入力に合わせる。
 * もうあったときは true を返す
 */
export const insertRow = async (table: string, id: string, petId: string, values: object) => {
  const { error, status } = await supabase.from(table).insert({ id, pet_id: petId, ...values });

  if (error && error.code !== duplicateIdCode) {
    throw createRequestError(status === 0, error);
  }

  if (error) {
    await updateRow(table, id, values);
  }

  return error !== null;
};

/** もう消えていたときも、成功にする */
export const deleteRow = async (table: string, id: string) => {
  await sendRequest(supabase.from(table).delete().eq("id", id));
};
