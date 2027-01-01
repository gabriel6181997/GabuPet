import { type NativeIntent } from "expo-router";

import { isSignInReturnUrl } from "@/session/open-sign-in-page";

/** ブラウザでのログインから戻ってきた URL では、画面を移らない。続きは openSignInPageInSafari が受け取る */
export const redirectSystemPath: NonNullable<NativeIntent["redirectSystemPath"]> = (event) => {
  return !event.initial && isSignInReturnUrl(event.path) ? null : event.path;
};
