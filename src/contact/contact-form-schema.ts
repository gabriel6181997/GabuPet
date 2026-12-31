import { type ImageSourcePropType } from "react-native";
import { z } from "zod";

import { emailSchema } from "@/session/auth-schemas";
import { requiredText } from "@/utils/form-schema";

export const contactTopics = ["bug", "feedback", "account", "other"] as const;

export type ContactTopic = (typeof contactTopics)[number];

export const MAX_SCREENSHOTS = 3;

/** アカウントにメールアドレスがない人には、返信先も入力してもらう */
export const createContactSchema = (hasEmail: boolean) => {
  return z.object({
    topic: z.enum(contactTopics),
    message: requiredText(),
    screenshots: z.custom<readonly ImageSourcePropType[]>(),
    replyEmail: hasEmail ? z.string() : emailSchema,
  });
};

export type ContactFormValues = z.infer<ReturnType<typeof createContactSchema>>;
