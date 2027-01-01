import { useTranslation } from "react-i18next";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";

import { type StoredPhoto } from "@/photos/use-stored-photo";

type CertificatePreviewProps = {
  photo: StoredPhoto;
  accessibilityLabel: string;
  /** 右下に出す「拡大」「撮り直す」 */
  actionLabel?: string;
  isDisabled?: boolean;
  className?: string;
  onPress: () => void;
};

/** 証明書の写真を小さく出す。端が切れないように、余白をつけて全体を見せる。読み込めなかったときは、押すと読み直す */
export const CertificatePreview = (props: CertificatePreviewProps) => {
  const { t } = useTranslation();
  const photo = props.photo;
  const hasFailed = photo.status === "offline" || photo.status === "failed";
  const errorText = photo.status === "offline" ? t("error.offline") : t("error.load");
  const actionLabel = hasFailed ? t("error.retry") : props.actionLabel;

  const handlePress = () => {
    if (hasFailed) {
      photo.reload();
    } else {
      props.onPress();
    }
  };

  return (
    <Pressable
      accessibilityLabel={hasFailed ? `${errorText} ${t("error.retry")}` : props.accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ busy: photo.status === "loading" }}
      className={`overflow-hidden rounded-2xl p-2 active:opacity-80 ${photo.status === "ready" ? "bg-certificate" : "bg-surface-muted"} ${props.className ?? ""}`}
      disabled={photo.status === "loading" || (props.isDisabled && !hasFailed)}
      onPress={handlePress}
    >
      {photo.status === "ready" ? (
        <Image accessible={false} className="size-full" resizeMode="contain" source={photo.photo} />
      ) : (
        <View className="size-full items-center justify-center">
          {hasFailed ? (
            <Text className="text-center font-rounded-bold text-[13px] text-foreground-sub">{errorText}</Text>
          ) : (
            <ActivityIndicator colorClassName="accent-vaccine" />
          )}
        </View>
      )}
      {actionLabel !== undefined && photo.status !== "loading" && (
        <View className="absolute right-2.5 bottom-2.5 rounded-full bg-surface px-2.5 py-1.5">
          <Text className="font-rounded-bold text-[11px] text-foreground">{actionLabel}</Text>
        </View>
      )}
    </Pressable>
  );
};
