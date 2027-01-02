// 端末の機能のうち、jest-expo の仮の動きだけでは足りないもの

// 端末の言語は日本語にする。英語で確かめるときは、テストの中で i18n.changeLanguage("en") を呼ぶ
jest.mock("expo-localization", () => {
  const locales = [{ languageTag: "ja-JP", languageCode: "ja", regionCode: "JP" }];

  return {
    getLocales: () => {
      return locales;
    },
    useLocales: () => {
      return locales;
    },
  };
});

jest.mock("expo-network", () => {
  const state = { type: "WIFI", isConnected: true, isInternetReachable: true };

  return {
    ...jest.requireActual("expo-network"),
    addNetworkStateListener: () => {
      return { remove: jest.fn() };
    },
    getNetworkStateAsync: () => {
      return Promise.resolve(state);
    },
  };
});

jest.mock("expo-notifications");
