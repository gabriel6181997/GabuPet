import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

/**
 * 端末に保存する値。アプリを開き直しても残る。
 * isLoaded が true になるまでは、保存した値をまだ読み込んでいない
 */
export const useStoredValue = <T extends string>(
  key: string,
  initialValue: T,
  /** 保存した文字を使ってよいか。古い版が保存した、今はない値などを除く */
  isValid: (stored: string) => stored is T,
) => {
  const [value, setValue] = useState<T>(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isActive = true;

    const load = async () => {
      // 読み込めなくてもアプリは使えるので、初期値のまま進める
      const stored = await AsyncStorage.getItem(key).catch(() => {
        return null;
      });

      if (!isActive) {
        return;
      }

      if (stored !== null && isValid(stored)) {
        setValue(stored);
      }

      setIsLoaded(true);
    };

    load();

    return () => {
      isActive = false;
    };
  }, [key, isValid]);

  const updateValue = (nextValue: T) => {
    setValue(nextValue);
    // 保存できなくても、アプリを閉じるまでは選んだ値で動く
    AsyncStorage.setItem(key, nextValue).catch((error: unknown) => {
      console.warn(`${key} を端末に保存できませんでした`, error);
    });
  };

  return { value, setValue: updateValue, isLoaded };
};
