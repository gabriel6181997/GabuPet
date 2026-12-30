import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/placeholder-screen";

const VetNotesNoteidVisitsNewScreen = () => {
  return (
    <PlaceholderScreen
      number="22c"
      title="通院メモを記録"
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

export default VetNotesNoteidVisitsNewScreen;
