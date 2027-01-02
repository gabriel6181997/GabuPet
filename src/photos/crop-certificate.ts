import { requireOptionalNativeModule } from "expo";

type DocumentCropperModule = { cropAsync: (uri: string) => Promise<string | null> };

// 自分で作った部品（modules/document-cropper）なので、Expo Go と Web版には入っていない
const documentCropper = requireOptionalNativeModule<DocumentCropperModule>("DocumentCropper");

/**
 * 選んだ写真から証明書を見つけて、まわりの机などを切り落とし、傾きも直す。
 * 見つからないときや、切り抜けない端末では、元の写真をそのまま返す
 */
export const cropCertificate = async (uri: string): Promise<string> => {
  if (documentCropper === null) {
    return uri;
  }

  try {
    return (await documentCropper.cropAsync(uri)) ?? uri;
  } catch (error) {
    // 切り抜けなくても、写真は使える
    console.warn("証明書を切り抜けませんでした", error);

    return uri;
  }
};
