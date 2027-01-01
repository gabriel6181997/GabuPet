import { supabase } from "@/supabase/client";

import { type AuthErrorKey, getAuthErrorKey } from "./auth-error";
import { toAccount } from "./load-session";
import { useSession } from "./session-provider";

/**
 * ログインしたままメールアドレスを変える。メールアドレスがない人が、新しく登録するときにも使う。
 * どれも、うまくいけば null、失敗したら画面に出す文のキーを返す
 */
export const useEmailChange = () => {
  const { pendingVerification, startVerification, updateAccount } = useSession();

  /** 新しいアドレスに確認コードを送る。コードの入力が要るときは needsCode を返す */
  const sendCode = async (email: string): Promise<AuthErrorKey | "needsCode" | null> => {
    const { data, error } = await supabase.auth.updateUser({ email });

    // 前の画面に戻って、もう一度保存したとき。続けては送れないが、前のコードが使えるので、そのまま進める
    if (error?.code === "over_email_send_rate_limit" && pendingVerification?.email === email) {
      return "needsCode";
    }

    if (error) {
      return error.code === "email_exists" ? "error.emailInUse" : getAuthErrorKey(error, "error.sendCode");
    }

    // ほかの端末で先に変えていて、この端末の表示だけが古かったとき。コードは届かない
    if (data.user.email === email) {
      updateAccount(toAccount(data.user));

      return null;
    }

    startVerification({ email, password: null });

    return "needsCode";
  };

  /** もう一度送る。resend は今のアドレスで人を探すので、メールアドレスがない人には届かない */
  const resendCode = async (email: string): Promise<AuthErrorKey | null> => {
    const { error } = await supabase.auth.updateUser({ email });

    return error && getAuthErrorKey(error, "error.sendCode");
  };

  const confirmCode = async (email: string, code: string): Promise<AuthErrorKey | null> => {
    const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: "email_change" });

    if (error) {
      return getAuthErrorKey(error, "error.save");
    }

    if (!data.user) {
      return "error.save";
    }

    updateAccount(toAccount(data.user));

    return null;
  };

  return { sendCode, resendCode, confirmCode };
};
