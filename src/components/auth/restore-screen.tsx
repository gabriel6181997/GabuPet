import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { type RestoreStatus } from "@/session/use-restore-session";
import { useSignOut } from "@/session/use-sign-out";

type RestoreScreenProps = {
  status: Exclude<RestoreStatus, "reading" | "done">;
  onRetry: () => void;
};

/** アプリを開いたときに、続きの画面を決めるためのデータを待つ画面。読めなかったときは、もう一度試すかログアウトできる */
export const RestoreScreen = (props: RestoreScreenProps) => {
  const { t } = useTranslation();
  const signOut = useSignOut();

  const handleSignOutPress = () => {
    signOut();
  };

  return (
    <View className="flex-1 items-center justify-center bg-background p-safe">
      {props.status === "loading" ? (
        <ActivityIndicator colorClassName="accent-primary" size="large" />
      ) : (
        <>
          <ErrorState kind={props.status === "offline" ? "offline" : "load"} onRetry={props.onRetry} />
          <Button label={t("settings.signOut")} variant="text" onPress={handleSignOutPress} />
        </>
      )}
    </View>
  );
};
