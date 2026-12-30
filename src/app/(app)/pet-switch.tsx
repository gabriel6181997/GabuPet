import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/placeholder-screen";

const PetSwitchScreen = () => {
  return (
    <PlaceholderScreen
      number="06・06d"
      title="ペットの切り替え"
      isSheet
      actions={[
        {
          label: "ペットを選ぶ",
          onPress: () => {
            router.back();
          },
        },
        {
          label: "ペットを追加",
          onPress: () => {
            router.replace("/pets/new");
          },
        },
      ]}
    />
  );
};

export default PetSwitchScreen;
