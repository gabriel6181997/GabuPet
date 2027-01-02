// Jest では必ず出る、直しようのない警告。残しておくと、本当の警告が埋もれる
const knownWarnings = [
  // CSS を読まないので、Uniwind が色を見つけられない
  "Uniwind - className",
  // jest-expo の中は Expo Go と同じ扱いになる。GabuPet はサーバーからの通知を使わない
  "expo-notifications: Android Push notifications",
  "`expo-notifications` functionality is not fully supported in Expo Go",
];

const originalWarn = console.warn;

console.warn = (...args: unknown[]) => {
  const message = args.map(String).join(" ");
  const isKnown = knownWarnings.some((warning) => {
    return message.includes(warning);
  });

  if (!isKnown) {
    originalWarn(...args);
  }
};
