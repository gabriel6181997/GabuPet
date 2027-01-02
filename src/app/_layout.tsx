import "../global.css";

import { useIsRestoring } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { useFonts } from "expo-font";
import { SplashScreen, Stack } from "expo-router";
import { maybeCompleteAuthSession } from "expo-web-browser";
import { useEffect } from "react";
import { type EdgeInsets, SafeAreaListener } from "react-native-safe-area-context";
import { Uniwind } from "uniwind";

import { RestoreScreen } from "@/components/auth/restore-screen";
import { fonts } from "@/constants/fonts";
import { tallSheetScreenOptions } from "@/constants/sheet-screen-options";
import { useStackScreenOptions } from "@/hooks/use-stack-screen-options";
import { LanguageProvider } from "@/i18n/language-provider";
import { keepRemindersVisible } from "@/notifications/reminder-scheduler";
import { ReminderSync } from "@/notifications/reminder-sync";
import { BreedPickerProvider } from "@/pets/breed-picker-provider";
import { PetProvider } from "@/pets/pet-provider";
import { queryClient } from "@/query/query-client";
import { copyOptions } from "@/query/query-copy";
import { RecordsProvider } from "@/records/records-provider";
import { SessionProvider, useSession } from "@/session/session-provider";
import { type SessionStage } from "@/session/types";
import { useRestoreSession } from "@/session/use-restore-session";

SplashScreen.preventAutoHideAsync();

// Web版で、ログインや連携のページから戻ってきたページを閉じて、元のページに結果を渡す。どの画面に戻っても動くように、ここで呼ぶ。
// iOS・Android では何もしない
maybeCompleteAuthSession();

keepRemindersVisible();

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
  const { status, retry } = useRestoreSession();
  // 端末に残した記録の写しを読み終わるまで待つ。待たないと、写しがあっても一瞬「読み込み中」になる
  const isRestoringCopy = useIsRestoring();
  const isReading = status === "reading" || isRestoringCopy;
  const entryRoute = entryRoutes[stage];
  const screenOptions = useStackScreenOptions();

  useEffect(() => {
    if (!isReading) {
      SplashScreen.hideAsync();
    }
  }, [isReading]);

  const handleRetry = () => {
    retry();
  };

  // どこから始めるかが決まるまで、ログインしている人にログイン画面が見えないようにする
  if (isReading) {
    return null;
  }

  if (status !== "done") {
    return <RestoreScreen status={status} onRetry={handleRetry} />;
  }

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

  if (!isReady) {
    return null;
  }

  return (
    <SafeAreaListener onChange={handleSafeAreaChange}>
      <PersistQueryClientProvider client={queryClient} persistOptions={copyOptions}>
        <SessionProvider>
          <PetProvider>
            <RecordsProvider>
              <ReminderSync />
              <BreedPickerProvider>
                <RootNavigator />
              </BreedPickerProvider>
            </RecordsProvider>
          </PetProvider>
        </SessionProvider>
      </PersistQueryClientProvider>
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
