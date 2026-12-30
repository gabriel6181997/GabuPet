import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const WeightsWeightidScreen = () => {
  return (
    <PlaceholderScreen
      number="19"
      title="体重を編集"
      actions={[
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

export default WeightsWeightidScreen;
