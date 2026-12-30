import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const MedicinesNewScreen = () => {
  return (
    <PlaceholderScreen
      number="16・17"
      title="お薬を追加"
      actions={[
        {
          label: "保存",
          onPress: () => {
            router.dismissTo("/medicines");
          },
        },
      ]}
    />
  );
};

export default MedicinesNewScreen;
