@AGENTS.md

# GabuPet

犬・猫のペット健康手帳アプリ（iOS・Android）。個人開発。

## このリポジトリのきまり

- パッケージ管理は yarn。ライブラリは `npx expo install <名前>` で入れる（Expo の SDK に合う版になる）
- コミットの前に Husky が lint-staged を動かし、ESLint と Prettier をかける
- 完了の前に `yarn typecheck` と `yarn lint` を通す
- 画面は `src/app/`（Expo Router）。ルートの決定は Notion の「GabuPetの画面一覧と遷移（第1弾）」の実装メモにある
- 秘密の鍵や運営者のメールアドレスはアプリに書かない（Supabase Edge Functions の環境変数に置く）。アプリに入れてよいのは `EXPO_PUBLIC_` の公開用の値だけ
