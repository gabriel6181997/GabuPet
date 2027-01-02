import { launchImageLibraryAsync, requestCameraPermissionsAsync } from "expo-image-picker";
import { useRef, useState } from "react";
import { type ImageSourcePropType } from "react-native";

import { cropCertificate } from "@/photos/crop-certificate";
import { takeCertificatePhoto } from "@/photos/take-certificate-photo";

export type PhotoSource = "library" | "camera";

// 正方形に切り取るのは、丸く出すプロフィールの写真だけ
const shapeOptions = {
  square: { allowsEditing: true, aspect: [1, 1] },
  original: { allowsEditing: false },
  // 端末の切り抜き画面は正方形にしか切れないので、選んだあとに紙の形で切り抜く
  certificate: { allowsEditing: false },
} satisfies Record<string, { allowsEditing: boolean; aspect?: [number, number] }>;

/**
 * 端末の写真を1枚選ぶか、カメラで撮る。写真の一覧は端末のものを開くので、写真の使用の許可はいらない。
 * カメラで撮るのは証明書だけ。許可がいるので、撮る前にお願いする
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
    if (source === "library") {
      const result = await launchImageLibraryAsync({ ...shapeOptions[shape], mediaTypes: ["images"], quality: 0.8 });

      if (result.canceled) {
        return null;
      }

      const { uri } = result.assets[0];

      return shape === "certificate" ? cropCertificate(uri) : uri;
    }

    const permission = await requestCameraPermissionsAsync();

    if (!permission.granted) {
      setIsCameraDenied(true);

      return null;
    }

    return takeCertificatePhoto();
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
      const uri = await launch(source);

      if (uri !== null) {
        onPick({ uri });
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
