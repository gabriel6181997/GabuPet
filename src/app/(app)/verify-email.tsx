import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const VerifyEmailScreen = () => {
  return (
    <PlaceholderScreen
      number="02d"
      title="メールの確認（メールアドレスの変更）"
      actions={[
        {
          label: "確認する",
          onPress: () => {
            router.back();
          },
        },
      ]}
    />
  );
};

export default VerifyEmailScreen;
