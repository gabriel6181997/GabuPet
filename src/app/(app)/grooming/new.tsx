import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const GroomingNewScreen = () => {
  return (
    <PlaceholderScreen
      number="35"
      title="お手入れを記録"
      actions={[
        {
          label: "保存",
          onPress: () => {
            router.dismissTo("/grooming");
          },
        },
      ]}
    />
  );
};

export default GroomingNewScreen;
