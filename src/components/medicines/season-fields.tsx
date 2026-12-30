import { type Control, useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { FormField } from "@/components/ui/form-field";
import { MonthField } from "@/components/ui/month-field";
import { useFieldError } from "@/hooks/use-field-error";
import { type PreventiveFormInput, type PreventiveFormValues } from "@/records/medicines/preventive-form-schema";

type SeasonFieldsProps = { control: Control<PreventiveFormInput, unknown, PreventiveFormValues> };

/** あげる時期。始めと終わりの月を、両方入れるか、両方空けておく */
export const SeasonFields = (props: SeasonFieldsProps) => {
  const { t } = useTranslation();
  const { field: startField } = useController({
    control: props.control,
    name: "seasonStartMonth",
    // 両方そろっているかは終わりの月で確かめるので、始めの月を変えたときも確かめ直す
    rules: { deps: ["seasonEndMonth"] },
  });
  const { field: endField, fieldState } = useController({ control: props.control, name: "seasonEndMonth" });
  const error = useFieldError(fieldState.error);

  const handleStartChange = (month: number | null) => {
    startField.onChange(month);
  };

  const handleEndChange = (month: number | null) => {
    endField.onChange(month);
  };

  return (
    <FormField error={error} hint={t("medicine.seasonHint")} label={t("medicine.seasonOptional")}>
      <View className="flex-row gap-3">
        <MonthField
          className="flex-1"
          hasError={error !== undefined && startField.value === null}
          label={t("medicine.seasonFrom")}
          value={startField.value}
          onChange={handleStartChange}
        />
        <MonthField
          className="flex-1"
          hasError={error !== undefined && endField.value === null}
          label={t("medicine.seasonTo")}
          value={endField.value}
          onChange={handleEndChange}
        />
      </View>
    </FormField>
  );
};
