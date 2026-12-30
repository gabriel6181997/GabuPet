import { PlaceholderScreen } from "@/components/ui/placeholder-screen";
import { useSession } from "@/session/session-provider";

const NewPasswordScreen = () => {
  const { setStage } = useSession();

  return (
    <PlaceholderScreen
      number="02f"
      title="新しいパスワード"
      actions={[
        {
          label: "パスワードを変更",
          onPress: () => {
            setStage("ready");
          },
        },
      ]}
    />
  );
};

export default NewPasswordScreen;
