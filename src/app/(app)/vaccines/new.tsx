import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const VaccinesNewScreen = () => {
  return (
    <PlaceholderScreen
      number="12・12d"
      title="ワクチンを記録"
      actions={[
        { label: "証明書を撮る・写真を選ぶ", href: "/vaccines/scan" },
        {
          label: "保存",
          onPress: () => {
            router.dismissTo("/vaccines");
          },
        },
      ]}
    />
  );
};

export default VaccinesNewScreen;
