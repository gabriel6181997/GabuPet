// 画像の import に型をつける。expo/types には画像の型が入っていない
declare module "*.png" {
  import { type ImageSourcePropType } from "react-native";

  const source: ImageSourcePropType;
  // eslint-disable-next-line import/no-default-export -- 画像の import の形に合わせる
  export default source;
}
