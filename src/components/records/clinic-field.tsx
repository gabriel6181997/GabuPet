import { type Control, type FieldPathByValue, type FieldValues, useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { FormTextField } from "@/components/form/form-text-field";
import { getRecentClinics } from "@/records/recent-clinics";
import { usePetRecords } from "@/records/use-pet-records";

type ClinicFieldProps<T extends FieldValues, V> = {
  /** V は、入力チェックを通したあとの値の型 */
  control: Control<T, unknown, V>;
  name: FieldPathByValue<T, string>;
  labelBadge?: string;
};

/** 動物病院の名前。前に入力した病院を押すと、そのまま入る */
export const ClinicField = <T extends FieldValues, V>(props: ClinicFieldProps<T, V>) => {
  const { t } = useTranslation();
  const { field } = useController({ control: props.control, name: props.name });
  const petRecords = usePetRecords();
  // もう入っている名前は、押しても変わらないので出さない
  const clinics = getRecentClinics(petRecords).filter((clinic) => {
    return clinic !== field.value;
  });

  return (
    <View className="gap-2">
      <FormTextField
        control={props.control}
        label={t("common.vetClinicOptional")}
        labelBadge={props.labelBadge}
        name={props.name}
      />
      {clinics.length > 0 && (
        <View className="flex-row flex-wrap items-center gap-1.5">
          <Text className="font-rounded-bold text-xs text-foreground-muted">{t("common.recentClinics")}</Text>
          {clinics.map((clinic) => {
            const handlePress = () => {
              field.onChange(clinic);
            };

            return (
              <Pressable
                key={clinic}
                accessibilityRole="button"
                className="min-h-8 justify-center rounded-full bg-surface-muted px-3 active:opacity-60"
                hitSlop={6}
                onPress={handlePress}
              >
                <Text className="font-rounded-bold text-xs text-foreground-sub">{clinic}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
};
