import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const VetNotesNoteidScreen = () => {
  return (
    <PlaceholderScreen
      number="21・21b・22a"
      title="カルテ"
      actions={[
        { label: "編集", href: "/vet-notes/1/edit" },
        { label: "体調を記録", href: "/vet-notes/1/conditions/new" },
        { label: "体調の記録を選ぶ", href: "/vet-notes/1/conditions/1" },
        { label: "通院メモを記録", href: "/vet-notes/1/visits/new" },
        { label: "通院メモを編集", href: "/vet-notes/1/visits/1" },
      ]}
    />
  );
};

export default VetNotesNoteidScreen;
