import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const PetsPetidEditScreen = () => {
  return (
    <PlaceholderScreen
      number="09"
      title="ペット情報を編集"
      actions={[
        { label: "猫種・犬種を選ぶ", href: "/breed-picker" },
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

export default PetsPetidEditScreen;
