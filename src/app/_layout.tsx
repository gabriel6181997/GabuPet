import "../global.css";

import { useFonts } from "expo-font";
import { SplashScreen, Stack } from "expo-router";
import { useEffect } from "react";
import { I18nextProvider } from "react-i18next";
import { type EdgeInsets, SafeAreaListener } from "react-native-safe-area-context";
import { Uniwind } from "uniwind";

import { fonts } from "@/constants/fonts";
import { i18n } from "@/i18n";
import { useSyncDeviceLanguage } from "@/i18n/use-sync-device-language";

SplashScreen.preventAutoHideAsync();

// p-safe などのクラスが iOS・Android でも効くように、ノッチなどの余白を Uniwind に渡す
const handleSafeAreaChange = (data: { insets: EdgeInsets }) => {
  Uniwind.updateInsets(data.insets);
};

const RootLayout = () => {
  useSyncDeviceLanguage();
  const [hasLoadedFonts, fontError] = useFonts(fonts);
  // 読み込みに失敗したときは、端末のフォントで表示する
  const isReady = hasLoadedFonts || fontError !== null;

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync();
    }
  }, [isReady]);

  if (!isReady) {
    return null;
  }

  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaListener onChange={handleSafeAreaChange}>
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaListener>
    </I18nextProvider>
  );
};

export default RootLayout;
