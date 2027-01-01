import { type User } from "@supabase/supabase-js";

import { supabase } from "@/supabase/client";

/** ログインに使ったアカウントの名前。わからないときは空の文字 */
export const getFullName = (user: User) => {
  const fullName: unknown = user.user_metadata.full_name;

  return typeof fullName === "string" ? fullName : "";
};

/**
 * Apple が名前を教えてくれるのは、最初の1回だけ。名前の画面の途中でアプリを閉じても残るように、サーバーに保存する。
 * 保存できなくてもログインは続け、今回の名前の画面にだけ入れる
 */
export const saveFullName = async (user: User, fullName: string): Promise<User> => {
  const { data, error } = await supabase.auth.updateUser({ data: { full_name: fullName } });

  if (error) {
    console.warn("アカウントの名前を保存できませんでした", error);

    return { ...user, user_metadata: { ...user.user_metadata, full_name: fullName } };
  }

  return data.user;
};
