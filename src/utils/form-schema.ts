import { z } from "zod";

import { type DateString, toDateString } from "@/utils/date";

/** まだ選んでいないときは null になる欄。保存するときには、必ず選んであるようにする */
export const requiredSelect = <T>() => {
  return z.custom<T | null>().transform((value, context): T => {
    if (value === null) {
      context.addIssue({ code: "custom", message: "validation.select" });

      return z.NEVER;
    }

    return value;
  });
};

/** 今日までの日付 */
export const requiredPastDate = () => {
  return requiredSelect<DateString>().refine((date) => {
    return date <= toDateString(new Date());
  }, "validation.pastDate");
};

export const requiredText = () => {
  return z.string().trim().min(1, "validation.required");
};

/** 任意の文字の欄。空のときは null にして保存する */
export const optionalText = () => {
  return z
    .string()
    .trim()
    .transform((text) => {
      return text === "" ? null : text;
    });
};

/** 任意の数字の欄。空のときは null にし、入れたときは 0 より大きいことを確かめる */
export const optionalPositiveNumber = (max: number) => {
  return z.string().transform((text, context) => {
    if (text === "") {
      return null;
    }

    const value = Number(text);

    if (!(value > 0 && value <= max)) {
      context.addIssue({ code: "custom", message: "validation.weight" });

      return z.NEVER;
    }

    return value;
  });
};
