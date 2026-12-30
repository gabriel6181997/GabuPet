import { PlaceholderScreen } from "@/components/placeholder-screen";

const RecordsScreen = () => {
  return (
    <PlaceholderScreen
      number="10"
      title="記録"
      hasBackButton={false}
      actions={[
        { label: "ワクチン", href: "/vaccines" },
        { label: "お薬", href: "/medicines" },
        { label: "体重", href: "/weights" },
        { label: "お手入れ", href: "/grooming" },
      ]}
    />
  );
};

export default RecordsScreen;
