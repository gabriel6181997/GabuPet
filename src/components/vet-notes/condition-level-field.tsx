import { type Control, useController } from "react-hook-form";
import { Pressable, Text, View } from "react-native";

import { FormField } from "@/components/ui/form-field";
import { Icon } from "@/components/ui/icon";
import { useFieldError } from "@/hooks/use-field-error";
import {
  type ConditionFormInput,
  type ConditionFormValues,
  conditionLevels,
} from "@/records/vet-notes/condition-form-schema";
import { conditionStyles } from "@/records/vet-notes/condition-styles";
import { useConditionLabels } from "@/records/vet-notes/use-condition-labels";

type ConditionLevelFieldProps = {
  control: Control<ConditionFormInput, unknown, ConditionFormValues>;
  name: "energy" | "appetite";
  label: string;
};

/** 元気・食欲を ○△✕ から選ぶ */
export const ConditionLevelField = (props: ConditionLevelFieldProps) => {
  const { field, fieldState } = useController({ control: props.control, name: props.name });
  const { getLevelLabel } = useConditionLabels();
  const error = useFieldError(fieldState.error);

  return (
    <FormField error={error} label={props.label}>
      <View accessibilityLabel={props.label} accessibilityRole="radiogroup" className="flex-row gap-2">
        {conditionLevels.map((level) => {
          const style = conditionStyles[level];
          const isSelected = field.value === level;

          const handlePress = () => {
            field.onChange(level);
          };

          return (
            <Pressable
              key={level}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              className={`flex-1 items-center gap-1 rounded-[14px] border-[1.5px] px-1 py-2.5 active:opacity-80 ${isSelected ? `${style.border} ${style.background}` : "border-border bg-surface"}`}
              onPress={handlePress}
            >
              <Icon name={style.icon} size={24} colorClassName={isSelected ? style.accent : "accent-foreground-sub"} />
              <Text
                className={`text-center font-rounded-bold text-[11px] ${isSelected ? style.text : "text-foreground-sub"}`}
              >
                {getLevelLabel(level)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </FormField>
  );
};
