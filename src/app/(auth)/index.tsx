import { PlaceholderScreen } from "@/components/ui/placeholder-screen";
import { useSession } from "@/session/session-provider";

const SignInScreen = () => {
  const { setStage } = useSession();

  return (
    <PlaceholderScreen
      number="01・01b"
      title="ログイン"
      hasBackButton={false}
      actions={[
        {
          label: "LINE・Apple・Googleで続ける",
          onPress: () => {
            setStage("onboarding");
          },
        },
        { label: "メールアドレスで続ける", href: "/email" },
        { label: "利用規約", href: "/terms" },
        { label: "プライバシーポリシー", href: "/privacy" },
      ]}
    />
  );
};

export default SignInScreen;
