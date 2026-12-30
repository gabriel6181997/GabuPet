import { launchImageLibraryAsync } from "expo-image-picker";
import { useState } from "react";
import { type ImageSourcePropType } from "react-native";

/** 端末の写真を1枚選び、正方形に切り取る。写真の一覧は端末のものを開くので、写真の使用の許可はいらない */
export const usePhotoPicker = (onPick: (photo: ImageSourcePropType) => void) => {
  const [hasFailed, setHasFailed] = useState(false);

  const pickPhoto = async () => {
    setHasFailed(false);

    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        onPick({ uri: result.assets[0].uri });
      }
    } catch (error) {
      console.warn("写真を開けませんでした", error);
      setHasFailed(true);
    }
  };

  return { pickPhoto, hasFailed };
};
