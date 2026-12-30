import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const WeightsScreen = () => {
  return (
    <PlaceholderScreen
      number="18"
      title="体重"
      actions={[
        { label: "追加", href: "/weights/new" },
        { label: "記録を選ぶ", href: "/weights/1" },
        { label: "「通院メモから」の記録を選ぶ", href: "/vet-notes/1" },
      ]}
    />
  );
};

export default WeightsScreen;
