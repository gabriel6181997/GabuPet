import { Stack } from "expo-router";

import { sheetScreenOptions } from "@/constants/sheet-screen-options";
import { useStackScreenOptions } from "@/hooks/use-stack-screen-options";
import { useOpenReminder } from "@/notifications/use-open-reminder";
import { usePets } from "@/pets/pet-provider";
import { CertificateScanProvider } from "@/records/vaccines/certificate-scan-provider";

// 通知などから直接開いたときも、下にタブの画面を置いて戻れるようにする
export const unstable_settings = { anchor: "(tabs)" };

const AppLayout = () => {
  const { pets } = usePets();
  const screenOptions = useStackScreenOptions();

  useOpenReminder();

  // 最後の1匹を削除したとき、登録の画面へ切り替わるまでの間に、ペットのいないホームを描かないようにする
  if (pets.length === 0) {
    return null;
  }

  return (
    <CertificateScanProvider>
      <Stack screenOptions={screenOptions}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="add" options={sheetScreenOptions} />
        <Stack.Screen name="pet-switch" options={sheetScreenOptions} />
      </Stack>
    </CertificateScanProvider>
  );
};

export default AppLayout;
