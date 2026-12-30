import { router } from "expo-router";
import { createContext, type PropsWithChildren, use, useState } from "react";

import { type BreedCode } from "./breeds";
import { type Species } from "./pet";

type BreedPickerRequest = {
  species: Species;
  /** 今選んでいるもの */
  value: BreedCode | null;
  onSelect: (breed: BreedCode) => void;
};

type BreedPickerContextValue = {
  /** URL から直接開いたときは null */
  request: BreedPickerRequest | null;
  openBreedPicker: (request: BreedPickerRequest) => void;
};

const BreedPickerContext = createContext<BreedPickerContextValue | null>(null);

/** 猫種・犬種を選ぶシートは別の画面（ルート）なので、選んだものを、開いた画面のフォームへここで渡す */
export const BreedPickerProvider = (props: PropsWithChildren) => {
  const [request, setRequest] = useState<BreedPickerRequest | null>(null);

  const openBreedPicker = (nextRequest: BreedPickerRequest) => {
    setRequest(nextRequest);
    router.push("/breed-picker");
  };

  return <BreedPickerContext value={{ request, openBreedPicker }}>{props.children}</BreedPickerContext>;
};

export const useBreedPicker = () => {
  const context = use(BreedPickerContext);

  if (!context) {
    throw new Error("useBreedPicker は BreedPickerProvider の中で使ってください");
  }

  return context;
};
