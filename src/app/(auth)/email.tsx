import { PlaceholderScreen } from "@/components/ui/placeholder-screen";
import { useSession } from "@/session/session-provider";

const EmailScreen = () => {
  const { setStage } = useSession();

  return (
    <PlaceholderScreen
      number="02"
      title="メールアドレスで続ける"
      actions={[
        { label: "登録する", href: "/verify" },
        {
          label: "ログイン",
          onPress: () => {
            setStage("ready");
          },
        },
        { label: "パスワードを忘れた方", href: "/reset-password" },
      ]}
    />
  );
};

export default EmailScreen;
