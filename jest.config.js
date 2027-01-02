const preset = require("jest-expo/jest-preset");

// 動かす場所（Mac・GitHub Actions）で日付が変わらないように、日本の時間にそろえる
process.env.TZ = "Asia/Tokyo";

// jest-expo は React Compiler を使わない。アプリと同じ動きで確かめられるように、TypeScript と JavaScript の変換で使うと伝える
const transform = Object.fromEntries(
  Object.entries(preset.transform).map(([pattern, transformer]) => {
    // 画像などの変換には caller がない
    if (!Array.isArray(transformer) || !transformer[1]?.caller) {
      return [pattern, transformer];
    }

    const [name, options] = transformer;

    return [pattern, [name, { ...options, caller: { ...options.caller, supportsReactCompiler: true } }]];
  }),
);

// Uniwind は変換する前のコードのまま配られているので、変換しないものの一覧から外す
const transformIgnorePatterns = preset.transformIgnorePatterns.map((pattern) => {
  return pattern.replace("standard-navigation", "standard-navigation|uniwind");
});

module.exports = {
  preset: "jest-expo",
  testMatch: ["<rootDir>/test/**/*.test.{ts,tsx}"],
  setupFiles: [
    "<rootDir>/test/setup/env.ts",
    "<rootDir>/test/setup/native-mocks.ts",
    "<rootDir>/test/setup/quiet-known-warnings.ts",
  ],
  transform,
  transformIgnorePatterns,
  moduleNameMapper: {
    // 書かないと、@/assets/ が src/assets/ として探される
    "^@/assets/(.*)$": "<rootDir>/assets/$1",
    "^@react-native-async-storage/async-storage$": "@react-native-async-storage/async-storage/jest/async-storage-mock",
    "\\.css$": "<rootDir>/test/setup/style-stub.ts",
  },
};
