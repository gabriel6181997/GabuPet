import { PlaceholderScreen } from "@/components/ui/placeholder-screen";
import { useSession } from "@/session/session-provider";

const NotifyScreen = () => {
  const { setStage } = useSession();

  return (
    <PlaceholderScreen
      number="04"
      title="通知の許可"
      hasBackButton={false}
      actions={[
        {
          label: "通知をオンにする・あとで",
          onPress: () => {
            setStage("ready");
          },
        },
      ]}
    />
  );
};

export default NotifyScreen;
