import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/placeholder-screen";

const VaccinesScanScreen = () => {
  return (
    <PlaceholderScreen
      number="12c"
      title="読み取り結果の確認"
      actions={[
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

export default VaccinesScanScreen;
