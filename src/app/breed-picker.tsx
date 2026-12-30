import { Redirect } from "expo-router";
import { useTranslation } from "react-i18next";

import { BreedList } from "@/components/pets/breed-list";
import { Sheet } from "@/components/ui/sheet";
import { useBreedPicker } from "@/pets/breed-picker-provider";
import { type BreedCode } from "@/pets/breeds";
import { goBack } from "@/utils/go-back";

const BreedPickerScreen = () => {
  const { t } = useTranslation();
  const { request } = useBreedPicker();

  if (!request) {
    return <Redirect href="/" />;
  }

  const handleSelect = (breed: BreedCode) => {
    request.onSelect(breed);
    goBack();
  };

  return (
    <Sheet
      isFullHeight
      title={request.species === "cat" ? t("petForm.breedPickerTitle") : t("petForm.breedPickerTitleDog")}
    >
      <BreedList species={request.species} value={request.value} onSelect={handleSelect} />
    </Sheet>
  );
};

export default BreedPickerScreen;
