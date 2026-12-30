import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const VetNotesNoteidVisitsVisitidScreen = () => {
  return (
    <PlaceholderScreen
      number="22c"
      title="通院メモを編集"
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

export default VetNotesNoteidVisitsVisitidScreen;
