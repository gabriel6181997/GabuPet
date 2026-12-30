import "../global.css";

import { useFonts } from "expo-font";
import { SplashScreen, Stack } from "expo-router";
import { useEffect } from "react";
import { type EdgeInsets, SafeAreaListener } from "react-native-safe-area-context";
import { Uniwind } from "uniwind";

import { fonts } from "@/constants/fonts";

SplashScreen.preventAutoHideAsync();

// p-safe などのクラスが iOS・Android でも効くように、ノッチなどの余白を Uniwind に渡す
const handleSafeAreaChange = (data: { insets: EdgeInsets }) => {
  Uniwind.updateInsets(data.insets);
};

const RootLayout = () => {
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
    <SafeAreaListener onChange={handleSafeAreaChange}>
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaListener>
  );
};

export default RootLayout;
