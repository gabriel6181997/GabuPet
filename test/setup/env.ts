// テストから gabupet-dev や本番につながらないように、つながらない値を入れる。.env の値は使わない
process.env.EXPO_PUBLIC_SUPABASE_URL = "http://supabase.test";
process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-key";

// 仮の返事を用意し忘れたときに、本物の通信をせずに失敗させる
globalThis.fetch = (input) => {
  const url = input instanceof Request ? input.url : String(input);

  return Promise.reject(new TypeError(`テストの中では通信できません：${url}`));
};
