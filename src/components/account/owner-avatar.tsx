import { Image, type ImageSourcePropType, View } from "react-native";

import { Icon } from "@/components/ui/icon";

type OwnerAvatarProps = {
  photo: ImageSourcePropType | null;
  /** medium は設定、large はアカウント */
  size: "medium" | "large";
};

const sizes = {
  medium: { container: "size-12", icon: 26 },
  large: { container: "size-22", icon: 44 },
} as const;

/** 飼い主の丸い画像。画像がないときは人の形を出す。名前は横に書くので、読み上げはしない */
export const OwnerAvatar = (props: OwnerAvatarProps) => {
  const size = sizes[props.size];

  return (
    <View
      className={`items-center justify-center overflow-hidden rounded-full border border-border bg-surface-muted ${size.container}`}
    >
      {props.photo ? (
        <Image accessible={false} className="size-full" resizeMode="cover" source={props.photo} />
      ) : (
        <Icon name="user" size={size.icon} colorClassName="accent-foreground-muted" />
      )}
    </View>
  );
};
