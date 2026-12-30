import { Stack } from "expo-router";
import { useState } from "react";

import { useStackScreenOptions } from "@/hooks/use-stack-screen-options";
import { useSession } from "@/session/session-provider";

// 登録の途中で開いたときは、名前の画面から始める
export const unstable_settings = { anchor: "name" };

const OnboardingLayout = () => {
  const { owner } = useSession();
  const screenOptions = useStackScreenOptions();
  // 最後のペットを削除した人は名前を入れ終えているので、ペットの登録から始める。
  // 名前を入れたあとに名前の画面が消えると戻れなくなるので、開いたときに決めたら変えない
  const [shouldAskName] = useState(owner === null);

  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Protected guard={shouldAskName} redirectTo="pet-new">
        <Stack.Screen name="name" />
      </Stack.Protected>
      <Stack.Screen name="pet-new" />
      <Stack.Screen name="notify" />
    </Stack>
  );
};

export default OnboardingLayout;
