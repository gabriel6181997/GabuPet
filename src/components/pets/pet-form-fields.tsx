import { useController, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormChipGroup } from "@/components/form/form-chip-group";
import { FormDateField } from "@/components/form/form-date-field";
import { FormTextField } from "@/components/form/form-text-field";
import { BreedFields } from "@/components/pets/breed-fields";
import { PetPhotoField } from "@/components/pets/pet-photo-field";
import { FormField } from "@/components/ui/form-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useToday } from "@/hooks/use-today";
import { type Species } from "@/pets/pet";
import { type PetFormInput, type PetFormValues } from "@/pets/pet-form-schema";
import { useBirthdayText } from "@/pets/use-birthday-text";

type PetFormFieldsProps = {
  form: UseFormReturn<PetFormInput, unknown, PetFormValues>;
};

/** ペットの登録と編集で同じ入力欄 */
export const PetFormFields = (props: PetFormFieldsProps) => {
  const { t } = useTranslation();
  const today = useToday();
  const getBirthdayText = useBirthdayText();
  const { clearErrors, control, setValue } = props.form;
  const { field: speciesField } = useController({ control, name: "species" });
  const species = speciesField.value;

  const handleSpeciesChange = (nextSpecies: Species) => {
    if (nextSpecies === species) {
      return;
    }

    speciesField.onChange(nextSpecies);
    // 猫種と犬種は別の一覧なので、選び直してもらう
    setValue("breed", null, { shouldDirty: true });
    setValue("breedOther", "", { shouldDirty: true });
    clearErrors("breedOther");
  };

  return (
    <>
      <PetPhotoField control={control} species={species} />
      <FormField label={t("petForm.species")}>
        <SegmentedControl
          accessibilityLabel={t("petForm.species")}
          options={[
            { value: "dog", label: t("pet.dog") },
            { value: "cat", label: t("pet.cat") },
          ]}
          value={species}
          onChange={handleSpeciesChange}
        />
      </FormField>
      <FormTextField control={control} label={t("petForm.name")} name="name" />
      <FormChipGroup
        control={control}
        label={t("petForm.sex")}
        name="sex"
        options={[
          { value: "male", label: t("pet.male") },
          { value: "female", label: t("pet.female") },
        ]}
      />
      <BreedFields form={props.form} species={species} />
      <FormDateField
        control={control}
        formatValue={getBirthdayText}
        hint={t("petForm.birthdayHint")}
        label={t("petForm.birthday")}
        maximumDate={today}
        name="birthDate"
      />
      <FormTextField control={control} label={t("petForm.coatColorOptional")} name="coatColor" />
      <FormTextField
        control={control}
        inputProps={{ inputMode: "numeric" }}
        label={t("petForm.microchipOptional")}
        name="microchipNumber"
        placeholder={t("petForm.microchipPlaceholder")}
      />
    </>
  );
};
