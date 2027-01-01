import { signInWithBrowser } from "./browser-sign-in";
import { linkWithBrowser } from "./link-provider";

/** Android と Web版の、Apple でのログイン。ブラウザで Apple のページを開く（iPhone は apple-sign-in.ios.ts） */
export const signInWithApple = () => {
  return signInWithBrowser("apple");
};

/** Android と Web版で、ログインしているアカウントに Apple を足す */
export const linkApple = () => {
  return linkWithBrowser("apple");
};
