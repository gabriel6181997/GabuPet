import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType, Text, View } from "react-native";

import { FormError } from "@/components/form/form-error";
import { FormTextField } from "@/components/form/form-text-field";
import { ProfilePhotoCard } from "@/components/onboarding/profile-photo-card";
import { Button } from "@/components/ui/button";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ownerNameSchema } from "@/session/owner-schema";
import { useSession } from "@/session/session-provider";
import { useOwner } from "@/session/use-owner";
import { useSignOut } from "@/session/use-sign-out";

const NameScreen = () => {
  const { t } = useTranslation();
  const { account } = useSession();
  const { register } = useOwner();
  const signOut = useSignOut();
  const [photo, setPhoto] = useState<ImageSourcePropType | null>(account?.photo ?? null);
  const { control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(ownerNameSchema),
    defaultValues: { name: account?.name ?? "" },
    mode: "onTouched",
  });

  // ログインは済んでいるので、戻るときはログアウトして、ほかの方法でログインし直せるようにする
  const handleBackPress = () => {
    if (!formState.isSubmitting) {
      signOut();
    }
  };

  const handlePhotoChange = (nextPhoto: ImageSourcePropType | null) => {
    setPhoto(nextPhoto);
  };

  const handleNextPress = () => {
    // キーボードの「次へ」からも送れるので、送信中に押されたときは何もしない
    if (formState.isSubmitting) {
      return;
    }

    void handleSubmit(async (values) => {
      const errorKey = await register(values.name, photo);

      if (errorKey) {
        setError("root", { message: errorKey });

        return;
      }

      router.push("/pet-new");
    })();
  };

  // ログアウトしてからログイン画面へ移り終わるまでの間
  if (!account) {
    return null;
  }

  return (
    <Screen header={<ScreenHeader onBackPress={handleBackPress} />}>
      <View className="gap-1.5">
        <Text accessibilityRole="header" className="font-rounded-black text-2xl leading-[34px] text-foreground">
          {`${t("onboarding.name.titleLine1")}\n${t("onboarding.name.titleLine2")}`}
        </Text>
        <Text className="font-rounded-medium text-[13px] leading-[21px] text-foreground-sub">
          {t("onboarding.name.lead")}
        </Text>
      </View>
      <FormTextField
        control={control}
        hint={t("onboarding.name.help")}
        inputProps={{ autoComplete: "name", onSubmitEditing: handleNextPress, returnKeyType: "next" }}
        label={t("onboarding.name.label")}
        name="name"
        placeholder={t("onboarding.name.placeholder")}
      />
      <ProfilePhotoCard account={account} photo={photo} onChange={handlePhotoChange} />
      <Paragraph text={t("onboarding.name.changeLater")} variant="note" />
      <FormError control={control} />
      <Button isLoading={formState.isSubmitting} label={t("common.next")} onPress={handleNextPress} />
    </Screen>
  );
};

export default NameScreen;
