import { useController, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Keyboard } from "react-native";

import { FormTextField } from "@/components/form/form-text-field";
import { SelectField } from "@/components/ui/select-field";
import { useFieldError } from "@/hooks/use-field-error";
import { useBreedPicker } from "@/pets/breed-picker-provider";
import { type BreedCode, getBreedLabel } from "@/pets/breeds";
import { type Species } from "@/pets/pet";
import { type PetFormInput, type PetFormValues } from "@/pets/pet-form-schema";

type BreedFieldsProps = {
  form: UseFormReturn<PetFormInput, unknown, PetFormValues>;
  species: Species;
};

/** 猫種・犬種。「その他」を選ぶと、名前を入れる欄が出る */
export const BreedFields = (props: BreedFieldsProps) => {
  const { t } = useTranslation();
  const { openBreedPicker } = useBreedPicker();
  const { control, clearErrors } = props.form;
  const { field, fieldState } = useController({ control, name: "breed" });
  const error = useFieldError(fieldState.error);
  const isCat = props.species === "cat";
  const isOther = field.value === "other";

  const handleSelect = (breed: BreedCode) => {
    field.onChange(breed);

    if (breed !== "other") {
      // 名前の欄が消えるので、そのエラーも残さない
      clearErrors("breedOther");
    }
  };

  const handlePress = () => {
    Keyboard.dismiss();
    openBreedPicker({ species: props.species, value: field.value, onSelect: handleSelect });
  };

  return (
    <>
      <SelectField
        error={error}
        hint={isOther ? undefined : t("petForm.breedHint")}
        label={isCat ? t("petForm.breed") : t("petForm.breedDog")}
        placeholder={t("common.select")}
        value={field.value === null ? undefined : getBreedLabel(t, props.species, field.value)}
        onPress={handlePress}
      />
      {isOther && (
        <FormTextField
          control={control}
          hint={isCat ? t("petForm.breedOtherHint") : t("petForm.breedOtherHintDog")}
          label={isCat ? t("petForm.breedOtherName") : t("petForm.breedOtherNameDog")}
          name="breedOther"
        />
      )}
    </>
  );
};
