import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const VaccinesVaccineidScreen = () => {
  return (
    <PlaceholderScreen
      number="13・13d"
      title="ワクチンの記録（編集）"
      actions={[
        { label: "証明書の写真", href: "/vaccines/1/certificate" },
        {
          label: "保存",
          onPress: () => {
            router.back();
          },
        },
      ]}
    />
  );
};

export default VaccinesVaccineidScreen;
