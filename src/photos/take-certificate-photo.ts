import { CameraView } from "expo-camera";
import { launchCameraAsync } from "expo-image-picker";

const photoQuality = 0.8;

const takeWithCamera = async () => {
  const result = await launchCameraAsync({ mediaTypes: ["images"], quality: photoQuality });

  return result.canceled ? null : result.assets[0].uri;
};

/**
 * 証明書を撮る。端末の書類スキャナーが紙の端を見つけて、まわりの机などを切り落とし、傾きも直す。
 * 撮らずに閉じたときは null
 */
export const takeCertificatePhoto = async (): Promise<string | null> => {
  // Web版と、Google Play のない Android では使えない
  if (!CameraView.isDocumentScannerAvailable) {
    return takeWithCamera();
  }

  try {
    const result = await CameraView.scanDocumentAsync({ quality: photoQuality });

    // 続けて何枚も撮れるが、残せるのは1枚だけ。撮り直したと見て、最後の1枚を使う
    return result?.pages.at(-1) ?? null;
  } catch (error) {
    // Android では、スキャナーを端末に入れられないことがある。ふつうのカメラなら撮れる
    console.warn("書類スキャナーを使えませんでした", error);

    return takeWithCamera();
  }
};
