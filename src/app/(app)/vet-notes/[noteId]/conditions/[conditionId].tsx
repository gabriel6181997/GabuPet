import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const VetNotesNoteidConditionsConditionidScreen = () => {
  return (
    <PlaceholderScreen
      number="22b"
      title="体調の記録を編集"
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

export default VetNotesNoteidConditionsConditionidScreen;
