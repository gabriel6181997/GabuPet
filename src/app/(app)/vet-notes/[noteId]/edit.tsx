import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/placeholder-screen";

const VetNotesNoteidEditScreen = () => {
  return (
    <PlaceholderScreen
      number="22"
      title="カルテを編集"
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

export default VetNotesNoteidEditScreen;
