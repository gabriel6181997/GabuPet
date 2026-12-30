import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const NameScreen = () => {
  return (
    <PlaceholderScreen
      number="02b・02c"
      title="お名前の入力"
      hasBackButton={false}
      actions={[{ label: "次へ", href: "/pet-new" }]}
    />
  );
};

export default NameScreen;
