import { launchImageLibraryAsync } from "expo-image-picker";
import { useRef, useState } from "react";
import { type ImageSourcePropType } from "react-native";

/** 端末の写真を1枚選び、正方形に切り取る。写真の一覧は端末のものを開くので、写真の使用の許可はいらない */
export const usePhotoPicker = (onPick: (photo: ImageSourcePropType) => void) => {
  const [hasFailed, setHasFailed] = useState(false);
  const [isPicking, setIsPicking] = useState(false);
  // state は次の描画まで変わらないので、続けて押されたかどうかはこちらで見る
  const isPickingRef = useRef(false);

  const pickPhoto = async () => {
    // 一覧が開くまでに少しかかる。その間にもう一度開くと、選んだ写真を受け取れなくなる
    if (isPickingRef.current) {
      return;
    }

    isPickingRef.current = true;
    setIsPicking(true);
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

    isPickingRef.current = false;
    setIsPicking(false);
  };

  return { pickPhoto, isPicking, hasFailed };
};
