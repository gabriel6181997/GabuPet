import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

const Home = () => {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center gap-2 bg-background">
      <Text className="font-rounded-black text-2xl text-foreground">GabuPet</Text>
      <Text className="font-rounded-medium text-sm text-foreground-sub">{t("auth.catchphrase")}</Text>
    </View>
  );
};

export default Home;
