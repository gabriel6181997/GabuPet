import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { type PetFormInput, petFormSchema } from "./pet-form-schema";

/** ペットの登録と編集で使うフォーム */
export const usePetForm = (defaultValues: PetFormInput) => {
  return useForm({ resolver: zodResolver(petFormSchema), defaultValues, mode: "onTouched" });
};
