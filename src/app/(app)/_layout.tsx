import { Stack } from "expo-router";

import { sheetScreenOptions } from "@/constants/sheet-screen-options";
import { useStackScreenOptions } from "@/hooks/use-stack-screen-options";
import { PetProvider } from "@/pets/pet-provider";

// 通知などから直接開いたときも、下にタブの画面を置いて戻れるようにする
export const unstable_settings = { anchor: "(tabs)" };

const AppLayout = () => {
  const screenOptions = useStackScreenOptions();

  return (
    <PetProvider>
      <Stack screenOptions={screenOptions}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="add" options={sheetScreenOptions} />
        <Stack.Screen name="pet-switch" options={sheetScreenOptions} />
      </Stack>
    </PetProvider>
  );
};

export default AppLayout;
