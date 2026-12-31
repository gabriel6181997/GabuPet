import { zodResolver } from "@hookform/resolvers/zod";
import Constants from "expo-constants";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { useController, useForm } from "react-hook-form";
import { Trans, useTranslation } from "react-i18next";
import { type ImageSourcePropType, Text } from "react-native";

import { ScreenshotField } from "@/components/contact/screenshot-field";
import { FormChipGroup } from "@/components/form/form-chip-group";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { InfoNote } from "@/components/ui/info-note";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { type ContactFormValues, contactTopics, createContactSchema } from "@/contact/contact-form-schema";
import { sendContact } from "@/contact/send-contact";
import { useHasFormErrors } from "@/hooks/use-has-form-errors";
import { useSession } from "@/session/session-provider";

const topicLabelKeys = {
  bug: "contact.topicBug",
  feedback: "contact.topicFeedback",
  account: "contact.topicAccount",
  other: "contact.topicOther",
} as const;

const ContactScreen = () => {
  const { t } = useTranslation();
  const { account } = useSession();
  const email = account?.email ?? null;
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(createContactSchema(email !== null)),
    defaultValues: { topic: "bug", message: "", screenshots: [], replyEmail: "" },
    mode: "onTouched",
  });
  const { field: screenshotsField } = useController({ control, name: "screenshots" });
  const hasErrors = useHasFormErrors(control);
  const isFocusedRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;

      return () => {
        isFocusedRef.current = false;
      };
    }, []),
  );

  const handleValidSubmit = async (values: ContactFormValues) => {
    await sendContact(values);

    // 送信中に前の画面へ戻ったときは、戻った先の画面を送信完了の画面に置き換えない
    if (isFocusedRef.current) {
      router.replace("/contact-done");
    }
  };

  const handleScreenshotsChange = (photos: readonly ImageSourcePropType[]) => {
    screenshotsField.onChange(photos);
  };

  const handleSendPress = () => {
    void handleSubmit(handleValidSubmit)();
  };

  return (
    <Screen header={<ScreenHeader title={t("contact.title")} />}>
      <Paragraph text={t("contact.lead")} />
      <FormChipGroup
        control={control}
        label={t("contact.topic")}
        name="topic"
        options={contactTopics.map((topic) => {
          return { value: topic, label: t(topicLabelKeys[topic]) };
        })}
      />
      <FormTextField
        control={control}
        isMultiline
        label={t("contact.message")}
        name="message"
        placeholder={t("contact.messagePlaceholder")}
      />
      <ScreenshotField photos={screenshotsField.value} onChange={handleScreenshotsChange} />
      {email === null ? (
        <FormTextField
          control={control}
          hint={t("contact.noEmail")}
          inputProps={{ autoCapitalize: "none", autoComplete: "email", autoCorrect: false, inputMode: "email" }}
          label={t("contact.replyEmail")}
          name="replyEmail"
          placeholder={t("contact.replyEmailPlaceholder")}
        />
      ) : (
        <InfoNote icon="mail">
          <Trans
            components={{ b: <Text className="font-rounded-bold text-foreground" /> }}
            i18nKey="contact.replyTo"
            t={t}
            values={{ email }}
          />
        </InfoNote>
      )}
      <InfoNote icon="info">{t("contact.deviceInfo", { version: Constants.expoConfig?.version })}</InfoNote>
      {hasErrors && <ErrorMessage message={t("validation.form")} />}
      <Button isLoading={formState.isSubmitting} label={t("contact.send")} onPress={handleSendPress} />
    </Screen>
  );
};

export default ContactScreen;
