import { type Control, useFieldArray } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { FormTextField } from "@/components/form/form-text-field";
import { AddButton } from "@/components/vet-notes/add-button";
import {
  emptyVisitTest,
  formatTemperatureInput,
  type VisitFormInput,
  type VisitFormValues,
} from "@/records/vet-notes/visit-form-schema";
import { formatWeightInput } from "@/records/weights/weight-form-schema";

type VisitTestFieldsProps = { control: Control<VisitFormInput, unknown, VisitFormValues> };

/** 検査の結果。体重と体温のほかは、名前と結果を自由に書き、いくつでも増やせる */
export const VisitTestFields = (props: VisitTestFieldsProps) => {
  const { t } = useTranslation();
  const { fields, append } = useFieldArray({ control: props.control, name: "tests" });

  const handleAddPress = () => {
    append(emptyVisitTest);
  };

  return (
    <View className="gap-2">
      <Text className="font-rounded-black text-sm text-foreground">{t("vetNote.visit.tests")}</Text>
      <View className="flex-row gap-3">
        <FormTextField
          className="flex-1"
          control={props.control}
          format={formatWeightInput}
          inputProps={{ inputMode: "decimal" }}
          label={t("vetNote.visit.weightOptional")}
          name="weightKg"
        />
        <FormTextField
          className="flex-1"
          control={props.control}
          format={formatTemperatureInput}
          inputProps={{ inputMode: "decimal" }}
          label={t("vetNote.visit.tempOptional")}
          name="temperatureC"
        />
      </View>
      {fields.map((item, index) => {
        return (
          <View key={item.id} className="flex-row gap-2">
            <FormTextField
              className="flex-1"
              control={props.control}
              label={t("vetNote.visit.testName")}
              name={`tests.${index}.name`}
              placeholder={t("vetNote.visit.testNamePlaceholder")}
            />
            <FormTextField
              className="flex-1"
              control={props.control}
              label={t("vetNote.visit.result")}
              name={`tests.${index}.result`}
              placeholder={t("vetNote.visit.resultPlaceholder")}
            />
          </View>
        );
      })}
      <AddButton isDashed label={t("vetNote.visit.addTest")} tone="neutral" onPress={handleAddPress} />
    </View>
  );
};
