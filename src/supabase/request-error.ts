/** 保存に失敗したときの文。翻訳ファイルのキーで持つ */
export type SaveErrorKey = "error.offline" | "error.save";

/** Supabase への読み書きに失敗したときに投げるエラー。サーバーに届かなかったのかどうかを残す */
export const createRequestError = (isOffline: boolean, cause: unknown) => {
  return Object.assign(new Error("Supabase への読み書きに失敗しました", { cause }), { isOffline });
};

/** インターネットにつながっていないための失敗か */
export const isOfflineError = (error: unknown) => {
  return error instanceof Error && "isOffline" in error && error.isOffline === true;
};

/** 保存に失敗したときに、画面に出す文を選ぶ */
export const getSaveErrorKey = (error: unknown): SaveErrorKey => {
  return isOfflineError(error) ? "error.offline" : "error.save";
};
