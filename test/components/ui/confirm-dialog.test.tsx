import "@/i18n";

import { fireEvent, render, screen } from "@testing-library/react-native";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";

describe("ConfirmDialog", () => {
  test("削除を押すと onConfirm、キャンセルを押すと onCancel が呼ばれる", async () => {
    const handleConfirm = jest.fn();
    const handleCancel = jest.fn();

    await render(
      <ConfirmDialog
        isVisible
        confirmLabel="削除"
        title="削除しますか？"
        onCancel={handleCancel}
        onConfirm={handleConfirm}
      />,
    );

    await fireEvent.press(screen.getByRole("button", { name: "削除" }));
    expect(handleConfirm).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole("button", { name: "キャンセル" }));
    expect(handleCancel).toHaveBeenCalledTimes(1);
  });

  test("処理中は、もう一度押すことも閉じることもできない", async () => {
    const handleConfirm = jest.fn();
    const handleCancel = jest.fn();

    await render(
      <ConfirmDialog
        isLoading
        isVisible
        confirmLabel="削除"
        title="削除しますか？"
        onCancel={handleCancel}
        onConfirm={handleConfirm}
      />,
    );

    await fireEvent.press(screen.getByRole("button", { name: "削除" }));
    await fireEvent.press(screen.getByRole("button", { name: "キャンセル" }));
    // ダイアログの外側。読み上げの対象から外れているので、隠れた部品も探す
    await fireEvent.press(screen.getByRole("button", { name: "閉じる", includeHiddenElements: true }));

    expect(handleConfirm).not.toHaveBeenCalled();
    expect(handleCancel).not.toHaveBeenCalled();
  });
});
