import { useRef, useState } from "react";

import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";

type SaveAction = () => Promise<SaveErrorKey | DeleteErrorKey | null>;

/**
 * 「今日あげた」など、一覧のカードからその場で保存するとき。保存中かどうかと、失敗したときの文を持つ。
 * shownState はカードの今の状態を表す文字（記録の ID など）。失敗のあとに読み直して変わったら、文を消す。
 * ほかの端末でもう済んでいたのに「もう一度」と出し続けると、次に押したときに取り消してしまうため
 */
export const useInlineSave = (shownState: string | null = null) => {
  const [isSaving, setIsSaving] = useState(false);
  const [failure, setFailure] = useState<{ errorKey: SaveErrorKey | DeleteErrorKey; shownState: string | null } | null>(
    null,
  );
  // state は次の描画まで変わらないので、続けて押されたかどうかはこちらで見る
  const isSavingRef = useRef(false);

  const save = async (action: SaveAction) => {
    if (isSavingRef.current) {
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setFailure(null);

    const nextErrorKey = await action();

    isSavingRef.current = false;
    setIsSaving(false);
    setFailure(nextErrorKey && { errorKey: nextErrorKey, shownState });
  };

  const errorKey = failure !== null && failure.shownState === shownState ? failure.errorKey : null;

  return { isSaving, errorKey, save };
};
