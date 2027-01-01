/** 保存に失敗したときの文。翻訳ファイルのキーで持つ */
export type SaveErrorKey = "error.offline" | "error.save";

/** 削除に失敗したときの文 */
export type DeleteErrorKey = "error.offline" | "error.delete";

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

/** 削除に失敗したときに、画面に出す文を選ぶ */
export const getDeleteErrorKey = (error: unknown): DeleteErrorKey => {
  return isOfflineError(error) ? "error.offline" : "error.delete";
};

/** 保存の途中で記録を消すときに使う。画面に出すのは「保存できませんでした」のほう */
export const toSaveErrorKey = (errorKey: SaveErrorKey | DeleteErrorKey | null): SaveErrorKey | null => {
  return errorKey === "error.delete" ? "error.save" : errorKey;
};

/** 削除の途中で記録を保存するときに使う。画面に出すのは「削除できませんでした」のほう */
export const toDeleteErrorKey = (errorKey: SaveErrorKey | DeleteErrorKey | null): DeleteErrorKey | null => {
  return errorKey === "error.save" ? "error.delete" : errorKey;
};
