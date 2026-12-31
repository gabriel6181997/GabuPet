import { type ContactFormValues } from "./contact-form-schema";

const SENDING_TIME_MS = 800;

/**
 * お問い合わせを送る。
 * Supabase の Edge Function につなぐまでの仮の処理で、どこにも送らない。
 * つなぐときに、アプリのバージョンと端末の種類を添え、送れなかったときのお知らせも足す
 */
export const sendContact = async (_values: ContactFormValues) => {
  await new Promise((resolve) => {
    setTimeout(resolve, SENDING_TIME_MS);
  });
};
