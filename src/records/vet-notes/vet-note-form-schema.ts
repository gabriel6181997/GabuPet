import { z } from "zod";

import { requiredText } from "@/utils/form-schema";

import { type VetNote } from "../models";

export const vetNoteFormSchema = z.object({
  mainConcern: requiredText(),
  // 増やしただけで書かなかった欄は、保存しない
  questions: z.array(z.object({ body: z.string().trim() })).transform((questions) => {
    return questions.flatMap((question) => {
      return question.body === "" ? [] : [question.body];
    });
  }),
});

export type VetNoteFormInput = z.input<typeof vetNoteFormSchema>;
export type VetNoteFormValues = z.output<typeof vetNoteFormSchema>;

export const emptyVetNoteForm: VetNoteFormInput = { mainConcern: "", questions: [] };

export const toVetNoteForm = (note: VetNote): VetNoteFormInput => {
  return {
    mainConcern: note.mainConcern,
    questions: note.questions.map((body) => {
      return { body };
    }),
  };
};
