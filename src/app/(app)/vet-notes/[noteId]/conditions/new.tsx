import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const VetNotesNoteidConditionsNewScreen = () => {
  return (
    <PlaceholderScreen
      number="22b"
      title="体調を記録"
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

export default VetNotesNoteidConditionsNewScreen;
