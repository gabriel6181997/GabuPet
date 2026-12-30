import { PlaceholderScreen } from "@/components/ui/placeholder-screen";
import { useSession } from "@/session/session-provider";

const VerifyScreen = () => {
  const { setStage } = useSession();

  return (
    <PlaceholderScreen
      number="02d"
      title="メールの確認"
      actions={[
        {
          label: "確認する",
          onPress: () => {
            setStage("onboarding");
          },
        },
      ]}
    />
  );
};

export default VerifyScreen;
