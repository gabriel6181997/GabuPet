import { PlaceholderScreen } from "@/components/ui/placeholder-screen";
import { useSession } from "@/session/session-provider";

const ConsentScreen = () => {
  const { setStage } = useSession();

  return (
    <PlaceholderScreen
      number="36"
      title="規約の再同意"
      hasBackButton={false}
      actions={[
        {
          label: "同意して続ける",
          onPress: () => {
            setStage("ready");
          },
        },
        { label: "利用規約", href: "/terms" },
        { label: "プライバシーポリシー", href: "/privacy" },
        {
          label: "ログアウト",
          onPress: () => {
            setStage("signedOut");
          },
        },
        { label: "お問い合わせ", href: "/contact" },
      ]}
    />
  );
};

export default ConsentScreen;
