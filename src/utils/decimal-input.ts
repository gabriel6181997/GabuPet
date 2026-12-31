/** 数字と小数点だけにし、決めた桁数までにする。全角の数字や、小数点の代わりのカンマも直す */
export const formatDecimalInput = (text: string, integerDigits: number, decimalDigits: number) => {
  const [integer, ...decimals] = text
    .normalize("NFKC")
    .replace(/[,。、]/g, ".")
    .replace(/[^0-9.]/g, "")
    .split(".");
  const kept = integer.slice(0, integerDigits);

  return decimals.length === 0 ? kept : `${kept}.${decimals.join("").slice(0, decimalDigits)}`;
};
