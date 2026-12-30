import { Image, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { type Pet } from "@/pets/pet";
import { speciesStyles } from "@/pets/species-styles";

type PetAvatarProps = {
  pet: Pet;
  size: "small" | "medium";
};

const sizes = {
  small: { container: "size-9", icon: 20 },
  medium: { container: "size-12", icon: 26 },
} as const;

/** ペットの丸い写真。写真がないときは肉球を出す。名前は横に書くので、読み上げはしない */
export const PetAvatar = (props: PetAvatarProps) => {
  const speciesStyle = speciesStyles[props.pet.species];
  const size = sizes[props.size];

  return (
    <View
      className={`items-center justify-center overflow-hidden rounded-full ${size.container} ${speciesStyle.background}`}
    >
      {props.pet.photo ? (
        <Image accessible={false} className="size-full" resizeMode="cover" source={props.pet.photo} />
      ) : (
        <Icon name="paw" size={size.icon} colorClassName={speciesStyle.accent} />
      )}
    </View>
  );
};
