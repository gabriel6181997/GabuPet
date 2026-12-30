import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const PetsNewScreen = () => {
  return (
    <PlaceholderScreen
      number="03"
      title="ペットを登録（2匹目から）"
      actions={[
        { label: "猫種・犬種を選ぶ", href: "/breed-picker" },
        {
          label: "登録する",
          onPress: () => {
            router.dismissTo("/");
          },
        },
      ]}
    />
  );
};

export default PetsNewScreen;
