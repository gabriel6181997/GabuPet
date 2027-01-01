import { digest, getRandomValues } from "expo-crypto";

// iOS・Android の JavaScript には crypto がない。ないままだと、supabase-js がブラウザでのログインに使う合い言葉を、
// 予想されやすい Math.random で作ってしまう
if (typeof globalThis.crypto === "undefined") {
  Object.defineProperty(globalThis, "crypto", {
    value: { getRandomValues, subtle: { digest } },
    configurable: true,
  });
}
