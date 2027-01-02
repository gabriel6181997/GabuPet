# GabuPet

犬・猫のペット健康手帳アプリ（iOS・Android）。

## 使っている技術

| 項目                             | 技術                                                                                                                                               |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| アプリの土台                     | Expo（SDK 58）・React Native・Expo Router・TypeScript                                                                                              |
| スタイリング                     | Uniwind（Tailwind CSS v4）                                                                                                                         |
| 入力フォーム                     | React Hook Form・Zod                                                                                                                               |
| ログイン・データベース・ファイル | Supabase（`@supabase/supabase-js`）                                                                                                                |
| データの読み込みと端末の写し     | `@tanstack/react-query`・`expo-network`・`@react-native-async-storage/async-storage`                                                               |
| ソーシャルログイン               | `expo-auth-session`・`expo-web-browser`・`expo-apple-authentication`                                                                               |
| グラフ                           | `react-native-gifted-charts`（`react-native-svg`・`expo-linear-gradient`）                                                                         |
| 通知                             | `expo-notifications`                                                                                                                               |
| 多言語対応                       | `i18next`・`react-i18next`・`expo-localization`                                                                                                    |
| 写真                             | `expo-image-picker`・`expo-image-manipulator`・`expo-camera`・`modules/document-cropper`（自作）                                                   |
| ID の生成                        | `expo-crypto`                                                                                                                                      |
| 証明書の読み取り                 | Claude Haiku 5.5（Supabase Edge Functions から呼ぶ）                                                                                               |
| メールの送信                     | Resend                                                                                                                                             |
| 利用規約・プライバシーポリシー   | `microcms-js-sdk`（まだつないでいない）                                                                                                            |
| コードの品質                     | ESLint・Prettier・Husky・lint-staged                                                                                                               |
| テスト                           | Jest（`jest-expo`）・React Native Testing Library・Maestro（E2E。まだ入れていない）・pgTAP（データベース）・Deno（Edge Functions）・GitHub Actions |

## はじめかた

```sh
yarn install
cp .env.example .env   # 値を入れる
yarn start
```

データベースの表と RLS は `supabase/` にあります。Macの中で動かす方法と、ログインの試し方は [AGENTS.md](./AGENTS.md) の「データベース」にあります。

## スクリプト

| コマンド              | 内容                                                     |
| --------------------- | -------------------------------------------------------- |
| `yarn start`          | 開発サーバーを起動する                                   |
| `yarn lint`           | ESLint でチェックする                                    |
| `yarn typecheck`      | TypeScript の型をチェックする                            |
| `yarn test`           | テストを動かす（`yarn test:watch` は、直すたびに動かす） |
| `yarn test:functions` | Edge Functions の型チェックとテストをする                |
| `yarn prettier`       | 整形されているかチェックする                             |
| `yarn fix`            | ESLint の自動修正と Prettier の整形をまとめて行う        |
