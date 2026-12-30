import { PlaceholderScreen } from "@/components/ui/placeholder-screen";
import { useSession } from "@/session/session-provider";

const AccountScreen = () => {
  const { setStage } = useSession();

  return (
    <PlaceholderScreen
      number="26"
      title="アカウント"
      actions={[
        { label: "メールアドレスを変える", href: "/verify-email" },
        {
          label: "退会する",
          onPress: () => {
            setStage("signedOut");
          },
        },
      ]}
    />
  );
};

export default AccountScreen;
