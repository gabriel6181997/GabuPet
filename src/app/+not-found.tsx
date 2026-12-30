import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { MessageState } from "@/components/ui/message-state";

const handleBackToStartPress = () => {
  router.replace("/");
};

// 存在しない URL を開いたとき
const NotFoundScreen = () => {
  const { t } = useTranslation();

  return (
    <View className="flex-1 justify-center bg-background p-safe">
      <MessageState
        actionLabel={t("error.backToStart")}
        icon="info"
        message={t("error.notFound")}
        onActionPress={handleBackToStartPress}
      />
    </View>
  );
};

export default NotFoundScreen;
