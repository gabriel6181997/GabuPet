import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const GroomingGroomingidScreen = () => {
  return (
    <PlaceholderScreen
      number="35"
      title="お手入れを編集"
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

export default GroomingGroomingidScreen;
