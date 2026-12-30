import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const VaccinesScreen = () => {
  return (
    <PlaceholderScreen
      number="11・11d"
      title="ワクチン"
      actions={[
        { label: "追加", href: "/vaccines/new" },
        { label: "記録を選ぶ", href: "/vaccines/1" },
      ]}
    />
  );
};

export default VaccinesScreen;
