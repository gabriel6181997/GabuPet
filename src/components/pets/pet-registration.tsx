import { useFormState } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormError } from "@/components/form/form-error";
import { PetFormFields } from "@/components/pets/pet-form-fields";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorMessage } from "@/components/ui/error-message";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useHasFormErrors } from "@/hooks/use-has-form-errors";
import { emptyPetForm } from "@/pets/pet-form-schema";
import { usePetForm } from "@/pets/use-pet-form";
import { usePetRegistration } from "@/pets/use-pet-registration";

type PetRegistrationProps = {
  /** 登録したあとの行き先は、はじめての登録と2匹目からで違う */
  onRegistered: () => void;
  hasBackButton?: boolean;
};

/** ペットの登録。はじめて使うときと、2匹目からの両方で使う */
export const PetRegistration = (props: PetRegistrationProps) => {
  const { t } = useTranslation();
  const { register, photoFailedPet, isSavingPhoto, retryPhoto, skipPhoto } = usePetRegistration(props.onRegistered);
  const form = usePetForm(emptyPetForm);
  // form.formState から読むと、React Compiler が form は同じものだと見て、表示を更新しない
  const { isSubmitting } = useFormState({ control: form.control });
  const hasErrors = useHasFormErrors(form.control);

  const handleSubmitPress = () => {
    void form.handleSubmit(async (values) => {
      const errorKey = await register(values);

      if (errorKey) {
        form.setError("root", { message: errorKey });
      }
    })();
  };

  const handlePhotoRetry = () => {
    void retryPhoto();
  };

  const handlePhotoSkip = () => {
    skipPhoto();
  };

  return (
    <>
      <Screen header={<ScreenHeader hasBackButton={props.hasBackButton} title={t("onboarding.pet.title")} />}>
        <PetFormFields form={form} />
        {hasErrors && <ErrorMessage message={t("validation.form")} />}
        <FormError control={form.control} />
        <Button isLoading={isSubmitting} label={t("onboarding.pet.submit")} onPress={handleSubmitPress} />
      </Screen>
      <ConfirmDialog
        body={t("dialog.petPhotoFailedBody", { name: photoFailedPet?.name })}
        cancelLabel={t("onboarding.notify.later")}
        confirmLabel={t("error.retry")}
        icon="alert"
        isLoading={isSavingPhoto}
        isVisible={photoFailedPet !== null}
        title={t("dialog.petPhotoFailedTitle")}
        onCancel={handlePhotoSkip}
        onConfirm={handlePhotoRetry}
      />
    </>
  );
};
