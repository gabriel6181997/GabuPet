import { useTranslation } from "react-i18next";
import { Image, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import catImage from "@/assets/images/illustrations/cat.png";
import dogImage from "@/assets/images/illustrations/dog.png";

type SparkleProps = { size: number; color: string; className: string };

const Sparkle = (props: SparkleProps) => {
  return (
    <View className={`absolute ${props.className}`}>
      <Svg height={props.size} viewBox="0 0 24 24" width={props.size}>
        <Path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z" fill={props.color} />
      </Svg>
    </View>
  );
};

/** ログイン画面の上半分。アプリの名前と、犬と猫のイラスト */
export const SignInHero = () => {
  const { t } = useTranslation();

  return (
    <View className="items-center">
      <View className="rounded-full border-[1.5px] border-border bg-surface px-3.5 py-1.5">
        <Text className="font-rounded-bold text-xs text-foreground-sub">{t("auth.badge")}</Text>
      </View>
      <Text accessibilityLabel="GabuPet" accessibilityRole="header" className="mt-2 font-number text-[52px]">
        <Text className="text-foreground">Gabu</Text>
        <Text className="text-accent">Pet</Text>
      </Text>
      <Text className="mt-1 text-center font-rounded-extrabold text-lg text-foreground">{t("auth.catchphrase")}</Text>
      <Text className="mt-1.5 text-center font-rounded-medium text-[13px] leading-[21px] text-foreground-sub">
        {`${t("auth.lead1")}\n${t("auth.lead2")}`}
      </Text>
      <View className="mt-3 h-48 w-70">
        <View className="absolute top-1 left-10 size-50 rounded-full bg-primary-soft" />
        <Sparkle className="top-4 left-4.5" color="#9fdcc8" size={22} />
        <Sparkle className="top-1 right-4" color="#c9bef2" size={19} />
        <Sparkle className="top-28 right-0.5" color="#f4b8a8" size={14} />
        <Image
          accessibilityLabel={t("auth.illustrationDog")}
          className="absolute top-9 left-2 h-40 w-38"
          resizeMode="contain"
          source={dogImage}
        />
        <Image
          accessibilityLabel={t("auth.illustrationCat")}
          className="absolute top-7 right-1 h-42 w-40"
          resizeMode="contain"
          source={catImage}
        />
      </View>
    </View>
  );
};
