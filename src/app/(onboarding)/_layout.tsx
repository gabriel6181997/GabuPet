import { Stack } from "expo-router";
import { useState } from "react";

import { useStackScreenOptions } from "@/hooks/use-stack-screen-options";
import { usePets } from "@/pets/pet-provider";
import { useSession } from "@/session/session-provider";

// 登録の途中で開いたときは、名前の画面から始める
export const unstable_settings = { anchor: "name" };

const OnboardingLayout = () => {
  const { owner } = useSession();
  const { pets } = usePets();
  const screenOptions = useStackScreenOptions();
  const hasPet = pets.length > 0;
  // 最後のペットを削除した人は名前を入れ終えているので、ペットの登録から始める。
  // 名前を入れたあとに名前の画面が消えると戻れなくなるので、開いたときに決めたら変えない
  const [shouldAskName] = useState(owner === null);

  // ペットを登録したら、残りは通知の画面だけにする。戻ってもう一度登録し、同じペットが2匹できるのを防ぐ
  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Protected guard={!hasPet && shouldAskName} redirectTo={hasPet ? "notify" : "pet-new"}>
        <Stack.Screen name="name" />
      </Stack.Protected>
      <Stack.Protected guard={!hasPet} redirectTo="notify">
        <Stack.Screen name="pet-new" />
      </Stack.Protected>
      <Stack.Protected guard={hasPet} redirectTo={shouldAskName ? "name" : "pet-new"}>
        <Stack.Screen name="notify" />
      </Stack.Protected>
    </Stack>
  );
};

export default OnboardingLayout;
