/** 下から出てくるシート（06・07）の表示のしかた。高さは中身に合わせる */
export const sheetScreenOptions = {
  presentation: "formSheet",
  sheetAllowedDetents: "fitToContents",
  sheetGrabberVisible: true,
  sheetCornerRadius: 28,
} as const;

/** 長い一覧を出すシート（03a）。高さを決めておき、中でスクロールする */
export const tallSheetScreenOptions = {
  ...sheetScreenOptions,
  sheetAllowedDetents: [0.88],
};
