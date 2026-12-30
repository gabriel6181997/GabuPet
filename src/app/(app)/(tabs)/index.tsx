import { PlaceholderScreen } from "@/components/placeholder-screen";

const HomeScreen = () => {
  return (
    <PlaceholderScreen
      number="05・05d"
      title="ホーム"
      hasBackButton={false}
      actions={[
        { label: "ペットの切り替え", href: "/pet-switch" },
        { label: "お知らせ（ベル）", href: "/notifications" },
        { label: "ペットのカード", href: "/pets/1" },
        { label: "次の予定：ワクチン", href: "/vaccines" },
        { label: "獣医師に見せる画面", href: "/vet-view" },
      ]}
    />
  );
};

export default HomeScreen;
