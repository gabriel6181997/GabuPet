import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const ContactScreen = () => {
  return (
    <PlaceholderScreen
      number="32・32b"
      title="お問い合わせ"
      actions={[
        {
          label: "送信する",
          onPress: () => {
            router.replace("/contact-done");
          },
        },
      ]}
    />
  );
};

export default ContactScreen;
