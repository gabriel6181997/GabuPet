import { Fredoka_700Bold } from "@expo-google-fonts/fredoka/700Bold";
import { MPLUSRounded1c_500Medium } from "@expo-google-fonts/m-plus-rounded-1c/500Medium";
import { MPLUSRounded1c_700Bold } from "@expo-google-fonts/m-plus-rounded-1c/700Bold";
import { MPLUSRounded1c_800ExtraBold } from "@expo-google-fonts/m-plus-rounded-1c/800ExtraBold";
import { MPLUSRounded1c_900Black } from "@expo-google-fonts/m-plus-rounded-1c/900Black";

// キーは global.css の --font-* の値とそろえる。
// 太さごとに別の名前にするのは、1つの名前にまとめると Android 9 以前で太さが変わらないため
export const fonts = {
  "MPLUSRounded1c-Medium": MPLUSRounded1c_500Medium,
  "MPLUSRounded1c-Bold": MPLUSRounded1c_700Bold,
  "MPLUSRounded1c-ExtraBold": MPLUSRounded1c_800ExtraBold,
  "MPLUSRounded1c-Black": MPLUSRounded1c_900Black,
  "Fredoka-Bold": Fredoka_700Bold,
};
