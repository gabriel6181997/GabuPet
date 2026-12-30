import { router } from "expo-router";

/** 1つ前の画面へ戻る。通知などから直接開いて戻る先がないときは、最初の画面へ移る */
export const goBack = () => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace("/");
  }
};
