import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const PetNewScreen = () => {
  return (
    <PlaceholderScreen
      number="03・03b"
      title="ペットを登録"
      actions={[
        { label: "猫種・犬種を選ぶ", href: "/breed-picker" },
        { label: "登録する", href: "/notify" },
      ]}
    />
  );
};

export default PetNewScreen;
