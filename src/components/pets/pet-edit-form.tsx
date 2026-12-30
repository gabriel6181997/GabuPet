import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { PetFormFields } from "@/components/pets/pet-form-fields";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorMessage } from "@/components/ui/error-message";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { type Pet } from "@/pets/pet";
import { type PetFormValues, toPet, toPetForm } from "@/pets/pet-form-schema";
import { usePetForm } from "@/pets/use-pet-form";

type PetEditFormProps = {
  pet: Pet;
  onSave: (pet: Pet) => void;
};

/** ペット情報の編集。種類（犬・猫）を変えたときは、保存する前に確認する */
export const PetEditForm = (props: PetEditFormProps) => {
  const { t } = useTranslation();
  const form = usePetForm(toPetForm(props.pet));
  // 確認のダイアログを出している間、保存を待っている内容
  const [pendingValues, setPendingValues] = useState<PetFormValues | null>(null);
  const { errors, isSubmitted } = form.formState;
  const hasErrors = isSubmitted && Object.keys(errors).length > 0;
  // 種類は2つなので、変えたあとの種類は「今と違うほう」になる
  const otherSpecies = props.pet.species === "cat" ? t("pet.dog") : t("pet.cat");

  const handleSavePress = () => {
    void form.handleSubmit((values) => {
      if (values.species === props.pet.species) {
        props.onSave(toPet(props.pet.id, values));
      } else {
        setPendingValues(values);
      }
    })();
  };

  const handleSpeciesChangeCancel = () => {
    setPendingValues(null);
  };

  const handleSpeciesChangeConfirm = () => {
    if (pendingValues) {
      setPendingValues(null);
      props.onSave(toPet(props.pet.id, pendingValues));
    }
  };

  return (
    <>
      <Screen
        header={
          <>
            <ScreenHeader
              actionLabel={t("common.save")}
              title={t("petForm.editTitle")}
              onActionPress={handleSavePress}
            />
            {/* 保存は右上のボタンなので、どこまでスクロールしていても見える所に出す */}
            {hasErrors && (
              <View className="px-6 pb-2">
                <ErrorMessage message={t("validation.form")} />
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
        isVisible={pendingValues !== null}
        title={t("petForm.speciesChangeTitle", { species: otherSpecies })}
        onCancel={handleSpeciesChangeCancel}
        onConfirm={handleSpeciesChangeConfirm}
      />
    </>
  );
};
