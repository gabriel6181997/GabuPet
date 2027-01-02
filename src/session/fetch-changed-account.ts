import { supabase } from "@/supabase/client";

import { toAccount } from "./load-session";
import { type Account } from "./session-provider";

/**
 * サーバーの今の連携とメールアドレスを読み、手元と違うときだけ返す。同じときと、読めなかったときは null。
 * 端末に保存したログインの状態には、最後に保存したときのものが入っているので、ほかの端末で変えたことはわからない。
 * ほかの端末で退会していたら、ログアウトする。useRestoreSession に SIGNED_OUT が届き、ログイン画面へ戻る
 */
export const fetchChangedAccount = async (account: Account): Promise<Account | null> => {
  const { data, error } = await supabase.auth.getUser();

  // ログインの情報は、アカウントを消しても最長1時間使えるので、自動ではログアウトにならない
  if (error?.code === "user_not_found") {
    await supabase.auth.signOut({ scope: "local" });

    return null;
  }

  // 読めなくても、手元のもので使える
  if (error || data.user.id !== account.userId) {
    return null;
  }

  const fetched = toAccount(data.user);

  if (JSON.stringify(fetched) === JSON.stringify(account)) {
    return null;
  }

  // 次に開いたときに古いものが出ないように、端末に保存した状態も新しくする。getUser だけでは変わらない
  await supabase.auth.refreshSession();

  return fetched;
};
