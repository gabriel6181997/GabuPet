import { signInWithBrowser } from "./browser-sign-in";

/** Android と Web版の、Apple でのログイン。ブラウザで Apple のページを開く（iPhone は apple-sign-in.ios.ts） */
export const signInWithApple = () => {
  return signInWithBrowser("apple");
};
