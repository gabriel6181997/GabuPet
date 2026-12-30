import { useCanGoBack } from "expo-router";

import { PetRegistration } from "@/components/pets/pet-registration";
import { useSession } from "@/session/session-provider";

const PetNewScreen = () => {
  const { hasAnsweredNotifications, finishOnboarding } = useSession();
  // 最後のペットを削除してここに来たときは、戻る画面がない
  const hasPreviousScreen = useCanGoBack();

  // 通知の画面へは、ペットができると _layout.tsx が切り替える。前に答えた人には、通知の画面を出さない
  const handleRegistered = () => {
    if (hasAnsweredNotifications) {
      finishOnboarding();
    }
  };

  return <PetRegistration hasBackButton={hasPreviousScreen} onRegistered={handleRegistered} />;
};

export default PetNewScreen;
