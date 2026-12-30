import { PlaceholderScreen } from "@/components/placeholder-screen";

const VetNotesScreen = () => {
  return (
    <PlaceholderScreen
      number="20"
      title="カルテ"
      hasBackButton={false}
      actions={[
        { label: "＋カルテを作る", href: "/vet-notes/new" },
        { label: "カルテを選ぶ", href: "/vet-notes/1" },
      ]}
    />
  );
};

export default VetNotesScreen;
