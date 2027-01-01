import { useRef, useState } from "react";

import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";

type SaveAction = () => Promise<SaveErrorKey | DeleteErrorKey | null>;

/** 「今日あげた」など、一覧のカードからその場で保存するとき。保存中かどうかと、失敗したときの文を持つ */
export const useInlineSave = () => {
  const [isSaving, setIsSaving] = useState(false);
  const [errorKey, setErrorKey] = useState<SaveErrorKey | DeleteErrorKey | null>(null);
  // state は次の描画まで変わらないので、続けて押されたかどうかはこちらで見る
  const isSavingRef = useRef(false);

  const save = async (action: SaveAction) => {
    if (isSavingRef.current) {
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setErrorKey(null);

    const nextErrorKey = await action();

    isSavingRef.current = false;
    setIsSaving(false);
    setErrorKey(nextErrorKey);
  };

  return { isSaving, errorKey, save };
};
