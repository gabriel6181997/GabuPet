import { Pressable, Text, View } from "react-native";

import { PetAvatar } from "@/components/pets/pet-avatar";
import { Icon } from "@/components/ui/icon";
import { type Pet } from "@/pets/pet";
import { usePetSummary } from "@/pets/use-pet-summary";

type PetOptionProps = {
  pet: Pet;
  isSelected: boolean;
  onSelect: (petId: string) => void;
};

/** ペットの切り替えの1匹 */
export const PetOption = (props: PetOptionProps) => {
  const summary = usePetSummary(props.pet);

  const handlePress = () => {
    props.onSelect(props.pet.id);
  };

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: props.isSelected }}
      className={`flex-row items-center gap-3 rounded-[18px] border-2 bg-surface py-3 pr-3.5 pl-3 active:bg-surface-muted ${props.isSelected ? "border-accent" : "border-border"}`}
      onPress={handlePress}
    >
      <PetAvatar pet={props.pet} size="medium" />
      <View className="flex-1 gap-0.5">
        <Text className="font-rounded-black text-base text-foreground">{props.pet.name}</Text>
        <Text className="font-rounded-medium text-xs text-foreground-muted">{summary}</Text>
      </View>
      {props.isSelected && <Icon name="check" size={22} colorClassName="accent-accent" />}
    </Pressable>
  );
};
