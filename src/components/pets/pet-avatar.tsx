import { Image, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { type Pet } from "@/pets/pet";
import { speciesStyles } from "@/pets/species-styles";

type PetAvatarProps = {
  pet: Pick<Pet, "species" | "photo">;
  /** regular は獣医師に見せる画面、large は登録・編集、xlarge はプロフィール */
  size: "small" | "medium" | "regular" | "large" | "xlarge";
  /** ペットの色のカードに置くとき。同じ色で見えなくならないように、背景を白にする */
  isOnColor?: boolean;
};

const sizes = {
  small: { container: "size-9", icon: 20 },
  medium: { container: "size-12", icon: 26 },
  regular: { container: "size-16", icon: 32 },
  large: { container: "size-22", icon: 40 },
  xlarge: { container: "size-26", icon: 48 },
} as const;

/** ペットの丸い写真。写真がないときは肉球を出す。名前は横に書くので、読み上げはしない */
export const PetAvatar = (props: PetAvatarProps) => {
  const speciesStyle = speciesStyles[props.pet.species];
  const size = sizes[props.size];

  return (
    <View
      className={`items-center justify-center overflow-hidden rounded-full ${size.container} ${props.isOnColor ? "bg-surface" : speciesStyle.background}`}
    >
      {props.pet.photo ? (
        <Image accessible={false} className="size-full" resizeMode="cover" source={props.pet.photo} />
      ) : (
        <Icon name="paw" size={size.icon} colorClassName={speciesStyle.accent} />
      )}
    </View>
  );
};
