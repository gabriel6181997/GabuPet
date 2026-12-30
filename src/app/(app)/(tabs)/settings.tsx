import { PlaceholderScreen } from "@/components/placeholder-screen";
import { useSession } from "@/session/session-provider";

const SettingsScreen = () => {
  const { setStage } = useSession();

  return (
    <PlaceholderScreen
      number="24"
      title="設定"
      hasBackButton={false}
      actions={[
        { label: "アカウント", href: "/account" },
        { label: "ペットの管理", href: "/pets/1" },
        { label: "通知の設定", href: "/notifications" },
        { label: "言語", href: "/language" },
        { label: "利用規約", href: "/terms" },
        { label: "プライバシーポリシー", href: "/privacy" },
        { label: "お問い合わせ", href: "/contact" },
        {
          label: "ログアウト",
          onPress: () => {
            setStage("signedOut");
          },
        },
        {
          label: "（確認用）規約の再同意を出す",
          onPress: () => {
            setStage("consent");
          },
        },
      ]}
    />
  );
};

export default SettingsScreen;
