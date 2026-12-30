import { randomUUID } from "expo-crypto";
import { useTranslation } from "react-i18next";

import { PetFormFields } from "@/components/pets/pet-form-fields";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { emptyPetForm, toPet } from "@/pets/pet-form-schema";
import { usePets } from "@/pets/pet-provider";
import { usePetForm } from "@/pets/use-pet-form";

type PetRegistrationProps = {
  /** 登録したあとの行き先は、はじめての登録と2匹目からで違う */
  onRegistered: () => void;
  hasBackButton?: boolean;
};

/** ペットの登録。はじめて使うときと、2匹目からの両方で使う */
export const PetRegistration = (props: PetRegistrationProps) => {
  const { t } = useTranslation();
  const { addPet } = usePets();
  const form = usePetForm(emptyPetForm);
  const { errors, isSubmitted } = form.formState;
  const hasErrors = isSubmitted && Object.keys(errors).length > 0;

  const handleSubmitPress = () => {
    void form.handleSubmit((values) => {
      addPet(toPet(randomUUID(), values));
      props.onRegistered();
    })();
  };

  return (
    <Screen header={<ScreenHeader hasBackButton={props.hasBackButton} title={t("onboarding.pet.title")} />}>
      <PetFormFields form={form} />
      {hasErrors && <ErrorMessage message={t("validation.form")} />}
      <Button label={t("onboarding.pet.submit")} onPress={handleSubmitPress} />
    </Screen>
  );
};
