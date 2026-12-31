import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

/**
 * 写真を縮めて JPEG にし、Base64 の文字で返す。
 * iPhone の写真（HEIC）は保存先で断られ、カメラの写真は大きすぎるので、送る前に必ず通す
 */
export const toJpeg = async (uri: string, maxLength: number) => {
  // 縦横の大きさは、読み込んでみないとわからない
  const original = await ImageManipulator.manipulate(uri).renderAsync();
  const context = ImageManipulator.manipulate(original);

  // 小さい写真は、引き伸ばさない
  if (Math.max(original.width, original.height) > maxLength) {
    context.resize(original.width >= original.height ? { width: maxLength } : { height: maxLength });
  }

  const resized = await context.renderAsync();
  const { base64 } = await resized.saveAsync({ base64: true, compress: 0.8, format: SaveFormat.JPEG });

  if (base64 === undefined) {
    throw new Error("写真を JPEG に変換できませんでした");
  }

  return base64;
};
