import { launchCameraAsync, launchImageLibraryAsync, requestCameraPermissionsAsync } from "expo-image-picker";
import { useRef, useState } from "react";
import { type ImageSourcePropType } from "react-native";

export type PhotoSource = "library" | "camera";

// 正方形に切り取るのは、丸く出すプロフィールの写真だけ。証明書は、端まで写ったまま使う
const shapeOptions = {
  square: { allowsEditing: true, aspect: [1, 1] },
  original: { allowsEditing: false },
} satisfies Record<string, { allowsEditing: boolean; aspect?: [number, number] }>;

/**
 * 端末の写真を1枚選ぶか、カメラで撮る。写真の一覧は端末のものを開くので、写真の使用の許可はいらない。
 * カメラは許可がいるので、撮る前にお願いする
 */
export const usePhotoPicker = (
  onPick: (photo: ImageSourcePropType) => void,
  shape: keyof typeof shapeOptions = "square",
) => {
  const [hasFailed, setHasFailed] = useState(false);
  const [isCameraDenied, setIsCameraDenied] = useState(false);
  const [isPicking, setIsPicking] = useState(false);
  // state は次の描画まで変わらないので、続けて押されたかどうかはこちらで見る
  const isPickingRef = useRef(false);

  const launch = async (source: PhotoSource) => {
    const options = { ...shapeOptions[shape], mediaTypes: ["images" as const], quality: 0.8 };

    if (source === "library") {
      return launchImageLibraryAsync(options);
    }

    const permission = await requestCameraPermissionsAsync();

    if (!permission.granted) {
      setIsCameraDenied(true);

      return null;
    }

    return launchCameraAsync(options);
  };

  const pickPhoto = async (source: PhotoSource = "library") => {
    // 一覧が開くまでに少しかかる。その間にもう一度開くと、選んだ写真を受け取れなくなる
    if (isPickingRef.current) {
      return;
    }

    isPickingRef.current = true;
    setIsPicking(true);
    setHasFailed(false);

    try {
      const result = await launch(source);

      if (result && !result.canceled) {
        onPick({ uri: result.assets[0].uri });
      }
    } catch (error) {
      console.warn("写真を開けませんでした", error);
      setHasFailed(true);
    }

    isPickingRef.current = false;
    setIsPicking(false);
  };

  const dismissCameraDenied = () => {
    setIsCameraDenied(false);
  };

  return { pickPhoto, isPicking, hasFailed, isCameraDenied, dismissCameraDenied };
};
