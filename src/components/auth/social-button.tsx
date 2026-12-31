import { Image, type ImageSourcePropType, Pressable, Text, View } from "react-native";

import appleLogo from "@/assets/images/brands/apple.png";
import googleLogo from "@/assets/images/brands/google.png";
import lineLogo from "@/assets/images/brands/line.png";
import { type SocialProvider } from "@/session/session-provider";

type SocialButtonProps = {
  provider: SocialProvider;
  label: string;
  isDisabled: boolean;
  onPress: (provider: SocialProvider) => void;
};

const styles = {
  line: { logo: lineLogo, container: "bg-line", label: "text-white", image: "size-6.5 rounded-[7px]" },
  apple: { logo: appleLogo, container: "bg-apple", label: "text-white", image: "h-5 w-4" },
  // 画像のまわりの枠が見えないように、少し大きくして切り取る
  google: {
    logo: googleLogo,
    container: "border-[1.5px] border-border bg-surface",
    label: "text-foreground",
    image: "size-7.5",
  },
} as const satisfies Record<
  SocialProvider,
  { logo: ImageSourcePropType; container: string; label: string; image: string }
>;

/** LINE・Apple・Google で続けるボタン */
export const SocialButton = (props: SocialButtonProps) => {
  const style = styles[props.provider];

  const handlePress = () => {
    props.onPress(props.provider);
  };

  return (
    <Pressable
      accessibilityLabel={props.label}
      accessibilityRole="button"
      accessibilityState={{ disabled: props.isDisabled }}
      className={`min-h-13 flex-row items-center justify-center gap-2 rounded-full px-5 active:opacity-80 disabled:opacity-40 ${style.container}`}
      disabled={props.isDisabled}
      onPress={handlePress}
    >
      <View className="size-6.5 items-center justify-center overflow-hidden">
        <Image
          accessible={false}
          className={style.image}
          resizeMode="contain"
          source={style.logo}
          tintColorClassName={props.provider === "apple" ? "accent-white" : undefined}
        />
      </View>
      <Text className={`font-rounded-bold text-base ${style.label}`}>{props.label}</Text>
    </Pressable>
  );
};
