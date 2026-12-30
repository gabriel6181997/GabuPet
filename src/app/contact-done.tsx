import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";
import { useSession } from "@/session/session-provider";

const ContactDoneScreen = () => {
  const { stage } = useSession();

  return (
    <PlaceholderScreen
      number="33"
      title="お問い合わせの送信完了"
      hasBackButton={false}
      actions={[
        {
          label: "設定に戻る",
          onPress: () => {
            router.dismissTo(stage === "consent" ? "/consent" : "/settings");
          },
        },
      ]}
    />
  );
};

export default ContactDoneScreen;
