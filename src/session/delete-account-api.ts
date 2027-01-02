import { FunctionsFetchError } from "@supabase/supabase-js";

import { supabase } from "@/supabase/client";

/** 退会に失敗したときの文。翻訳ファイルのキーで持つ */
export type DeleteAccountErrorKey = "error.deleteAccount" | "error.offline";

/**
 * 写真・ペット・アカウントを、サーバーからすべて消す。うまくいけば null。
 * アカウントを消すには管理者用の鍵が要るので、Edge Function で行う。途中で失敗しても、もう一度呼べば続きから消せる
 */
export const deleteAccount = async (): Promise<DeleteAccountErrorKey | null> => {
  const { error } = await supabase.functions.invoke("delete-account", { method: "POST" });

  if (!error) {
    return null;
  }

  console.warn("退会できませんでした", error);

  return error instanceof FunctionsFetchError ? "error.offline" : "error.deleteAccount";
};
