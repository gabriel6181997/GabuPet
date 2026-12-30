import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const MedicinesMedicineidScreen = () => {
  return (
    <PlaceholderScreen
      number="16・17"
      title="お薬を編集"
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

export default MedicinesMedicineidScreen;
