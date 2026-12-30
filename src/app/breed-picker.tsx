import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const BreedPickerScreen = () => {
  return (
    <PlaceholderScreen
      number="03a"
      title="猫種・犬種を選ぶ"
      isSheet
      actions={[
        {
          label: "選ぶ",
          onPress: () => {
            router.back();
          },
        },
      ]}
    />
  );
};

export default BreedPickerScreen;
