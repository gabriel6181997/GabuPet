import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const MedicinesScreen = () => {
  return (
    <PlaceholderScreen
      number="14・14b・15"
      title="お薬"
      actions={[
        { label: "追加", href: "/medicines/new" },
        { label: "お薬を選ぶ", href: "/medicines/1" },
      ]}
    />
  );
};

export default MedicinesScreen;
