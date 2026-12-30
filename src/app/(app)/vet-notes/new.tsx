import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const VetNotesNewScreen = () => {
  return (
    <PlaceholderScreen
      number="22"
      title="カルテを作る"
      actions={[
        {
          label: "カルテを作る",
          onPress: () => {
            router.replace("/vet-notes/1");
          },
        },
      ]}
    />
  );
};

export default VetNotesNewScreen;
