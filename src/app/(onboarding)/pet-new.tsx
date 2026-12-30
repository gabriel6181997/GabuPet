import { PlaceholderScreen } from "@/components/placeholder-screen";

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
