import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const PetsPetidScreen = () => {
  return (
    <PlaceholderScreen number="08" title="ペットのプロフィール" actions={[{ label: "編集", href: "/pets/1/edit" }]} />
  );
};

export default PetsPetidScreen;
