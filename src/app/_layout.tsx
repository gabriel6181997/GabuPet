import "../global.css";

import { useFonts } from "expo-font";
import { SplashScreen, Stack } from "expo-router";
import { useEffect } from "react";
import { type EdgeInsets, SafeAreaListener } from "react-native-safe-area-context";
import { Uniwind } from "uniwind";

import { fonts } from "@/constants/fonts";
import { tallSheetScreenOptions } from "@/constants/sheet-screen-options";
import { useStackScreenOptions } from "@/hooks/use-stack-screen-options";
import { LanguageProvider } from "@/i18n/language-provider";
import { NotificationSettingsProvider } from "@/notifications/notification-settings-provider";
import { BreedPickerProvider } from "@/pets/breed-picker-provider";
import { PetProvider } from "@/pets/pet-provider";
import { RecordsProvider } from "@/records/records-provider";
import { SessionProvider, type SessionStage, useSession } from "@/session/session-provider";

SplashScreen.preventAutoHideAsync();

// p-safe などのクラスが iOS・Android でも効くように、ノッチなどの余白を Uniwind に渡す
const handleSafeAreaChange = (data: { insets: EdgeInsets }) => {
  Uniwind.updateInsets(data.insets);
};

// ログインの段階ごとに、最初に開くルート
const entryRoutes = {
  signedOut: "(auth)",
  consent: "consent",
  onboarding: "(onboarding)",
  ready: "(app)",
} as const satisfies Record<SessionStage, string>;

// ログイン画面とホームはどちらも URL が / なので、/ を開くとグループ名のアルファベット順で (app) が選ばれる。
// 今の段階で開けない画面だったときは、redirectTo でその段階の最初のルートへ移す
const RootNavigator = () => {
  const { stage } = useSession();
  const entryRoute = entryRoutes[stage];
  const screenOptions = useStackScreenOptions();

  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Protected guard={stage === "signedOut"} redirectTo={entryRoute}>
        <Stack.Screen name={entryRoutes.signedOut} />
      </Stack.Protected>
      <Stack.Protected guard={stage === "consent"} redirectTo={entryRoute}>
        <Stack.Screen name={entryRoutes.consent} />
      </Stack.Protected>
      <Stack.Protected guard={stage === "onboarding"} redirectTo={entryRoute}>
        <Stack.Screen name={entryRoutes.onboarding} />
      </Stack.Protected>
      <Stack.Protected guard={stage === "ready"} redirectTo={entryRoute}>
        <Stack.Screen name={entryRoutes.ready} />
      </Stack.Protected>
      {/* ログイン前・登録の途中・ログイン後のどこからでも開く画面 */}
      <Stack.Screen name="terms" />
      <Stack.Screen name="privacy" />
      <Stack.Screen name="contact" />
      <Stack.Screen name="contact-done" />
      <Stack.Screen name="breed-picker" options={tallSheetScreenOptions} />
    </Stack>
  );
};

const RootContent = () => {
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
      <SessionProvider>
        <PetProvider>
          <RecordsProvider>
            <NotificationSettingsProvider>
              <BreedPickerProvider>
                <RootNavigator />
              </BreedPickerProvider>
            </NotificationSettingsProvider>
          </RecordsProvider>
        </PetProvider>
      </SessionProvider>
    </SafeAreaListener>
  );
};

const RootLayout = () => {
  return (
    <LanguageProvider>
      <RootContent />
    </LanguageProvider>
  );
};

export default RootLayout;
