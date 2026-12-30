import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const GroomingScreen = () => {
  return (
    <PlaceholderScreen
      number="34・34b"
      title="お手入れ"
      actions={[
        { label: "追加", href: "/grooming/new" },
        { label: "前回の日付を押す", href: "/grooming/1" },
      ]}
    />
  );
};

export default GroomingScreen;
