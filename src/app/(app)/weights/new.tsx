import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const WeightsNewScreen = () => {
  return (
    <PlaceholderScreen
      number="19"
      title="体重を記録"
      actions={[
        {
          label: "保存",
          onPress: () => {
            router.dismissTo("/weights");
          },
        },
      ]}
    />
  );
};

export default WeightsNewScreen;
