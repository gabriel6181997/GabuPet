import { Stack } from "expo-router";

import { useStackScreenOptions } from "@/hooks/use-stack-screen-options";

// 登録の途中で開いたときは、名前の画面から始める
export const unstable_settings = { anchor: "name" };

const OnboardingLayout = () => {
  return (
    <Stack screenOptions={useStackScreenOptions()}>
      <Stack.Screen name="name" />
      <Stack.Screen name="pet-new" />
      <Stack.Screen name="notify" />
    </Stack>
  );
};

export default OnboardingLayout;
