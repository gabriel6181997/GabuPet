import { act, fireEvent } from "@testing-library/react-native";
import { renderRouter, screen } from "expo-router/testing-library";

const renderApp = async () => {
  await renderRouter("./src/app");
  // 端末に残した言語・ログインの状態・記録の写しを読み終わるまで待つ
  await act(async () => {
    await jest.advanceTimersByTimeAsync(1000);
  });
};

describe("ログインしていない人の画面の移動", () => {
  test("同意にチェックを入れると、メールアドレスの画面へ進める", async () => {
    await renderApp();

    expect(screen).toHaveSegments(["(auth)"]);

    const emailButton = screen.getByRole("button", { name: "メールアドレスで続ける" });
    expect(emailButton).toBeDisabled();

    await fireEvent.press(screen.getByRole("checkbox"));
    await fireEvent.press(emailButton);

    expect(screen).toHavePathname("/email");
  });
});
