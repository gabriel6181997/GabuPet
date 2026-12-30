import { useTranslation } from "react-i18next";
import { ActivityIndicator, Image, type ImageSourcePropType, Pressable, Text, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorMessage } from "@/components/ui/error-message";
import { Icon } from "@/components/ui/icon";
import { Paragraph } from "@/components/ui/paragraph";
import { usePhotoPicker } from "@/hooks/use-photo-picker";
import { type Account } from "@/session/session-provider";

type PhotoButtonProps = {
  label: string;
  isSelected: boolean;
  /** 写真の一覧を開いている間 */
  isLoading?: boolean;
  onPress: () => void;
};

const PhotoButton = (props: PhotoButtonProps) => {
  return (
    <Pressable
      accessibilityLabel={props.label}
      accessibilityRole="button"
      accessibilityState={{ selected: props.isSelected, busy: props.isLoading }}
      className={`min-h-10 flex-1 items-center justify-center rounded-full border-[1.5px] px-3 py-1.5 active:opacity-80 ${props.isSelected ? "border-primary bg-primary" : "border-border bg-surface"}`}
      hitSlop={{ top: 4, bottom: 4 }}
      onPress={props.onPress}
    >
      {props.isLoading ? (
        <ActivityIndicator colorClassName={props.isSelected ? "accent-white" : "accent-foreground-sub"} />
      ) : (
        <Text
          className={`text-center font-rounded-bold text-[13px] ${props.isSelected ? "text-white" : "text-foreground-sub"}`}
        >
          {props.label}
        </Text>
      )}
    </Pressable>
  );
};

const providerNames = { line: "LINE", apple: "Apple", google: "Google", email: "" } as const satisfies Record<
  Account["provider"],
  string
>;

type ProfilePhotoCardProps = {
  account: Account;
  /** 使う画像。null は「画像なし」 */
  photo: ImageSourcePropType | null;
  onChange: (photo: ImageSourcePropType | null) => void;
};

/** プロフィール画像を選ぶ。ログインしたアカウントに画像があるときは、それを使うかどうかを聞く */
export const ProfilePhotoCard = (props: ProfilePhotoCardProps) => {
  const { t } = useTranslation();
  const { pickPhoto, isPicking, hasFailed } = usePhotoPicker(props.onChange);
  const accountPhoto = props.account.photo;
  const hasPickedPhoto = props.photo !== null && props.photo !== accountPhoto;

  const handleUseAccountPhoto = () => {
    props.onChange(accountPhoto);
  };

  const handlePickPress = () => {
    void pickPhoto();
  };

  const handleNoPhotoPress = () => {
    props.onChange(null);
  };

  return (
    <Card className="gap-3.5">
      <View className="flex-row items-center gap-3.5">
        {props.photo ? (
          <View className="rounded-full border-2 border-primary p-[3px]">
            <Image accessible={false} className="size-15 rounded-full" resizeMode="cover" source={props.photo} />
          </View>
        ) : (
          <View
            accessibilityLabel={t("onboarding.name.photoNotSet")}
            accessible
            className="size-17.5 items-center justify-center rounded-full border-2 border-dashed border-border bg-surface"
          >
            <Icon name="camera" size={22} colorClassName="accent-foreground-muted" />
          </View>
        )}
        <View className="flex-1 gap-1">
          <Text className="font-rounded-black text-[15px] leading-[22px] text-foreground">
            {accountPhoto
              ? t("onboarding.name.photoQuestion", { provider: providerNames[props.account.provider] })
              : t("onboarding.name.photoQuestionNoAccount")}
          </Text>
          <Paragraph text={t("onboarding.name.photoNote")} variant="note" />
        </View>
      </View>
      {hasFailed && <ErrorMessage message={t("error.load")} />}
      <View className="flex-row gap-2">
        {accountPhoto && (
          <PhotoButton
            isSelected={props.photo === accountPhoto}
            label={t("onboarding.name.usePhoto")}
            onPress={handleUseAccountPhoto}
          />
        )}
        <PhotoButton
          isLoading={isPicking}
          isSelected={!accountPhoto || hasPickedPhoto}
          label={accountPhoto || hasPickedPhoto ? t("onboarding.name.chooseAnother") : t("onboarding.name.choosePhoto")}
          onPress={handlePickPress}
        />
      </View>
      <Button
        className="-my-2 self-center"
        label={t("onboarding.name.noPhoto")}
        variant="text"
        onPress={handleNoPhotoPress}
      />
    </Card>
  );
};
