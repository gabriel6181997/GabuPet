import { useResolveClassNames } from "uniwind";

/** 画面を重ねる Stack に共通の設定。ヘッダーは画面ごとに自分で描く */
export const useStackScreenOptions = () => {
  const contentStyle = useResolveClassNames("bg-background");

  return { headerShown: false, contentStyle };
};
