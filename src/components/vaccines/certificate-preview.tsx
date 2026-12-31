import { Image, type ImageSourcePropType, Pressable, Text, View } from "react-native";

type CertificatePreviewProps = {
  photo: ImageSourcePropType;
  accessibilityLabel: string;
  /** 右下に出す「拡大」「撮り直す」 */
  actionLabel?: string;
  isDisabled?: boolean;
  className?: string;
  onPress: () => void;
};

/** 証明書の写真を小さく出す。端が切れないように、余白をつけて全体を見せる */
export const CertificatePreview = (props: CertificatePreviewProps) => {
  return (
    <Pressable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="button"
      className={`overflow-hidden rounded-2xl bg-certificate p-2 active:opacity-80 ${props.className ?? ""}`}
      disabled={props.isDisabled}
      onPress={props.onPress}
    >
      <Image accessible={false} className="size-full" resizeMode="contain" source={props.photo} />
      {props.actionLabel !== undefined && (
        <View className="absolute right-2.5 bottom-2.5 rounded-full bg-surface px-2.5 py-1.5">
          <Text className="font-rounded-bold text-[11px] text-foreground">{props.actionLabel}</Text>
        </View>
      )}
    </Pressable>
  );
};
