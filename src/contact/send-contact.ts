import { FunctionsFetchError, FunctionsHttpError } from "@supabase/supabase-js";
import Constants from "expo-constants";
import { modelName } from "expo-device";
import { Platform } from "react-native";

import { toScreenshotBase64 } from "@/photos/save-photo";
import { supabase } from "@/supabase/client";

import { type ContactFormValues } from "./contact-form-schema";

/** お問い合わせを送れなかったときの文。翻訳ファイルのキーで持つ */
export type SendContactErrorKey = "error.contactLimit" | "error.offline" | "error.send";

const osNames: Partial<Record<typeof Platform.OS, string>> = { android: "Android", ios: "iOS", web: "Web" };

const getDevice = () => {
  const osName = osNames[Platform.OS] ?? Platform.OS;

  return modelName === null ? osName : `${modelName}（${osName}）`;
};

const getErrorKey = (error: unknown): SendContactErrorKey => {
  if (error instanceof FunctionsFetchError) {
    return "error.offline";
  }

  // 同じ人が1時間に送れる数を超えると、429 が返る
  if (error instanceof FunctionsHttpError && (error.context as Response).status === 429) {
    return "error.contactLimit";
  }

  return "error.send";
};

/**
 * お問い合わせを運営者に送る。うまくいけば null。
 * 運営者のメールアドレスをアプリに入れないように、Edge Function から送る
 */
export const sendContact = async (
  values: ContactFormValues,
  hasEmail: boolean,
): Promise<SendContactErrorKey | null> => {
  try {
    const screenshots: string[] = [];

    // 大きい写真を一度に開くとメモリが足りなくなることがあるので、1枚ずつ縮める
    for (const photo of values.screenshots) {
      screenshots.push(await toScreenshotBase64(photo));
    }

    const { error } = await supabase.functions.invoke("send-contact", {
      body: {
        topic: values.topic,
        message: values.message,
        screenshots,
        replyEmail: hasEmail ? null : values.replyEmail,
        appVersion: Constants.expoConfig?.version ?? "",
        device: getDevice(),
      },
    });

    if (error) {
      throw error;
    }

    return null;
  } catch (error) {
    console.warn("お問い合わせを送れませんでした", error);

    return getErrorKey(error);
  }
};
