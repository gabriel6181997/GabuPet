import "i18next";

import type ja from "./locales/ja.json";

// t() のキーを補完し、存在しないキーを型エラーにする
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: { translation: typeof ja };
  }
}
