import { type User } from "@supabase/supabase-js";

import { supabase, verificationClient } from "@/supabase/client";

/** ログインに使ったアカウントの名前。わからないときは空の文字 */
export const getFullName = (user: User) => {
  // LINE の名前は、full_name ではなく name に入る
  const fullName: unknown = user.user_metadata.full_name ?? user.user_metadata.name;

  return typeof fullName === "string" ? fullName : "";
};

/** ログインに使ったアカウントの画像。画像がないときや、Apple のように受け取れないときは null */
export const getPhotoUrl = (user: User) => {
  // LINE の画像は、avatar_url ではなく picture に入る
  const photoUrl: unknown = user.user_metadata.avatar_url ?? user.user_metadata.picture;

  if (typeof photoUrl !== "string" || !photoUrl.startsWith("https://")) {
    return null;
  }

  // Google の画像は、そのままだと96pxで届き、ぼやける。末尾の数字を変えると大きくなる
  return photoUrl.replace(/=s\d+-c$/, "=s512-c");
};

/** パスワードを決めた人か。Supabase は教えてくれないので、savePassword が残した印を見る */
export const getHasPassword = (user: User) => {
  return user.user_metadata.has_password === true;
};

/** 確認コードを確かめた人のパスワードを保存し、パスワードを決めたことも残す */
export const savePassword = async (password: string) => {
  const metadata = { has_password: true };
  const { error } = await verificationClient.auth.updateUser({ password, data: metadata });

  if (error?.code !== "same_password") {
    return error;
  }

  // 今と同じパスワードなら、保存できているのと同じ。印は一緒に残らないので、別に保存する
  const { error: metadataError } = await verificationClient.auth.updateUser({ data: metadata });

  return metadataError;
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
