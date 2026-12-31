import { useState } from "react";
import { useFormState } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { FormError } from "@/components/form/form-error";
import { PetFormFields } from "@/components/pets/pet-form-fields";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorMessage } from "@/components/ui/error-message";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useHasFormErrors } from "@/hooks/use-has-form-errors";
import { type Pet } from "@/pets/pet";
import { type PetFormValues, toPet, toPetForm } from "@/pets/pet-form-schema";
import { usePetForm } from "@/pets/use-pet-form";
import { useUpdatePet } from "@/pets/use-update-pet";
import { type SaveErrorKey } from "@/supabase/request-error";

type PetEditFormProps = {
  pet: Pet;
  onSaved: () => void;
};

/** ペット情報の編集。種類（犬・猫）を変えたときは、保存する前に確認する */
export const PetEditForm = (props: PetEditFormProps) => {
  const { t } = useTranslation();
  // 入力している間にサーバーから読み直すことがある。写真を変えたかどうかは、開いたときのペットと比べる
  const [initialPet] = useState(props.pet);
  const form = usePetForm(toPetForm(initialPet));
  // 確認のダイアログを出している間、保存を待っている内容
  const [pendingValues, setPendingValues] = useState<PetFormValues | null>(null);
  const [isSavingSpecies, setIsSavingSpecies] = useState(false);
  const [speciesErrorKey, setSpeciesErrorKey] = useState<SaveErrorKey | null>(null);
  const updatePet = useUpdatePet();
  // form.formState から読むと、React Compiler が form は同じものだと見て、表示を更新しない
  const { errors, isSubmitting } = useFormState({ control: form.control });
  const hasErrors = useHasFormErrors(form.control);
  // 種類は2つなので、変えたあとの種類は「今と違うほう」になる
  const otherSpecies = props.pet.species === "cat" ? t("pet.dog") : t("pet.cat");

  const save = async (values: PetFormValues) => {
    const errorKey = await updatePet(initialPet, toPet(props.pet.id, values));

    if (errorKey === null) {
      // ダイアログは、画面を閉じるのと同時に消す
      setPendingValues(null);
      props.onSaved();
    }

    return errorKey;
  };

  const handleSavePress = () => {
    void form.handleSubmit(async (values) => {
      if (values.species !== props.pet.species) {
        setPendingValues(values);

        return;
      }

      const errorKey = await save(values);

      if (errorKey) {
        form.setError("root", { message: errorKey });
      }
    })();
  };

  const handleSpeciesChangeCancel = () => {
    setPendingValues(null);
    setSpeciesErrorKey(null);
  };

  const handleSpeciesChangeConfirm = async () => {
    if (pendingValues === null) {
      return;
    }

    setIsSavingSpecies(true);
    setSpeciesErrorKey(null);

    const errorKey = await save(pendingValues);

    setIsSavingSpecies(false);
    setSpeciesErrorKey(errorKey);
  };

  return (
    <>
      <Screen
        header={
          <>
            <ScreenHeader
              actionLabel={t("common.save")}
              isActionLoading={isSubmitting}
              title={t("petForm.editTitle")}
              onActionPress={handleSavePress}
            />
            {/* 保存は右上のボタンなので、どこまでスクロールしていても見える所に出す */}
            {(hasErrors || errors.root) && (
              <View className="px-6 pb-2">
                {hasErrors && <ErrorMessage message={t("validation.form")} />}
                <FormError control={form.control} />
              </View>
            )}
          </>
        }
      >
        <PetFormFields form={form} />
      </Screen>
      <ConfirmDialog
        body={t("petForm.speciesChangeBody")}
        confirmLabel={t("petForm.speciesChangeConfirm")}
        error={speciesErrorKey ? t(speciesErrorKey) : undefined}
        isLoading={isSavingSpecies}
        isVisible={pendingValues !== null}
        title={t("petForm.speciesChangeTitle", { species: otherSpecies })}
        onCancel={handleSpeciesChangeCancel}
        onConfirm={handleSpeciesChangeConfirm}
      />
    </>
  );
};
