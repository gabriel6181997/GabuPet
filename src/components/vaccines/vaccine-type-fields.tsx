import { type Control, useController, useFormState } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ChipGroup } from "@/components/ui/chip-group";
import { FormField } from "@/components/ui/form-field";
import { useFieldError } from "@/hooks/use-field-error";
import { type Species } from "@/pets/pet";
import {
  type VaccineFormInput,
  type VaccineFormValues,
  type VaccineGroup,
} from "@/records/vaccines/vaccine-form-schema";
import { type CombinationType, getCombinationCount, getCombinationOptions } from "@/records/vaccines/vaccine-types";

type VaccineTypeFieldsProps = {
  control: Control<VaccineFormInput, unknown, VaccineFormValues>;
  species: Species;
  labelBadge?: string;
  hint?: string;
  onGroupChange: () => void;
};

/** ワクチンの種類。犬は狂犬病か混合かを選び、混合のときだけ何種混合かを選ぶ。猫は何種混合かだけを選ぶ */
export const VaccineTypeFields = (props: VaccineTypeFieldsProps) => {
  const { t } = useTranslation();
  const { defaultValues } = useFormState({ control: props.control });
  const { field: groupField, fieldState: groupState } = useController({ control: props.control, name: "group" });
  const { field: combinationField, fieldState: combinationState } = useController({
    control: props.control,
    name: "combination",
  });
  const groupError = useFieldError(groupState.error);
  const combinationError = useFieldError(combinationState.error);
  // ペットの種類を犬から猫に直したあとも、狂犬病の記録は狂犬病のまま編集できるようにする
  const hasGroups = props.species === "dog" || defaultValues?.group === "rabies";
  const combinationOptions = getCombinationOptions(props.species, defaultValues?.combination ?? null).map((value) => {
    return { value, label: t("vaccine.combinationN", { count: getCombinationCount(value) }) };
  });

  const handleGroupChange = (group: VaccineGroup) => {
    groupField.onChange(group);
    props.onGroupChange();
  };

  const handleCombinationChange = (combination: CombinationType) => {
    combinationField.onChange(combination);
  };

  if (!hasGroups) {
    return (
      <FormField error={combinationError} hint={props.hint} label={t("vaccine.type")} labelBadge={props.labelBadge}>
        <ChipGroup
          accessibilityLabel={t("vaccine.type")}
          options={combinationOptions}
          value={combinationField.value}
          onChange={handleCombinationChange}
        />
      </FormField>
    );
  }

  return (
    <>
      <FormField error={groupError} hint={props.hint} label={t("vaccine.type")} labelBadge={props.labelBadge}>
        <ChipGroup
          accessibilityLabel={t("vaccine.type")}
          options={[
            { value: "rabies", label: t("vaccine.rabies") },
            { value: "combination", label: t("vaccine.combination") },
          ]}
          value={groupField.value}
          onChange={handleGroupChange}
        />
      </FormField>
      {groupField.value === "combination" && (
        <View className="rounded-2xl bg-surface-muted p-3.5">
          <FormField error={combinationError} label={t("vaccine.combinationType")}>
            <ChipGroup
              accessibilityLabel={t("vaccine.combinationType")}
              options={combinationOptions}
              value={combinationField.value}
              onChange={handleCombinationChange}
            />
          </FormField>
        </View>
      )}
    </>
  );
};
