# AGENTS.md - GabuPet プロジェクトガイド

AI エージェントがこのプロジェクトを理解し、直したり機能を足したりするための情報をまとめたものです。人間向けのはじめかたは [README.md](./README.md) にあります。

## プロジェクト概要

**GabuPet** は、犬・猫のペット健康手帳アプリ（iOS・Android）です。個人で開発しています。ワクチン・お薬・体重・お手入れ・カルテを記録し、予定をお知らせします。

- 日本語と英語に対応する。端末の言語が日本語なら日本語、それ以外は英語にする
- 画面の仕様とルートの決定は、Notion の「GabuPetの画面一覧と遷移（第1弾）」にある。デザインカンプにない画面や状態の見せ方は「GabuPetの画面で決めたこと（第1弾）」にある
- **第1弾の機能は、Supabase につなぎ終わった。** つないだのは、ログイン（メールアドレス・LINE・Apple・Google）とその連携と解除・メールアドレスの変更・飼い主の名前とプロフィール画像・規約への同意・ペットとそのすべての記録（証明書の写真も）・通知の設定・退会・お問い合わせ・証明書の読み取り。残りは、退会するときの Apple との連携の取り消し（Apple Developer Program への登録のあと）と、規約の本文（まだ仮の文章）

## 技術スタック

正確なバージョンは `package.json` と `yarn.lock` を見てください。

| 項目             | 技術                                                      | 備考                                                            |
| ---------------- | --------------------------------------------------------- | --------------------------------------------------------------- |
| アプリの土台     | Expo SDK 58・React Native・Expo Router・TypeScript        | `ios/`・`android/` は自動で作られるので編集しない               |
| スタイリング     | Uniwind（Tailwind CSS v4）                                | 色とフォントは `src/global.css` の `@theme`                     |
| 入力フォーム     | React Hook Form・Zod                                      |                                                                 |
| 多言語対応       | i18next・react-i18next・expo-localization                 | 文言は `src/i18n/locales/`                                      |
| グラフ           | react-native-gifted-charts                                |                                                                 |
| データとログイン | Supabase                                                  | 表と RLS、ログインまで。クライアントは `src/supabase/client.ts` |
| 読み込みと写し   | TanStack Query・AsyncStorage                              | 記録をサーバーから読み、写しを端末に残す。土台は `src/query/`   |
| 規約の本文       | microCMS                                                  | まだつないでいない。`src/sample-data/legal/` の仮の文章を出す   |
| コードの品質     | ESLint・Prettier（`printWidth: 120`）・Husky・lint-staged | コミットの前に自動で動く                                        |
| テスト           | Jest（`jest-expo`）・React Native Testing Library         | 置き場所と書き方は「テスト」の章                                |
| パッケージ管理   | Yarn 1.x                                                  |                                                                 |

## ディレクトリ構造

```
GabuPet/
├── assets/            # 画像・アイコン（@/assets/ で読み込む）
├── src/
│   ├── app/           # 画面（Expo Router）。画面と _layout.tsx だけを置く
│   │   ├── (auth)/       # ログイン前
│   │   ├── (onboarding)/ # お名前・通知の許可・最初のペットの登録
│   │   └── (app)/        # ログイン後。(tabs)/ は下のタブの画面
│   ├── components/    # 部品。機能ごとに分ける
│   │   ├── ui/           # どの機能でも使う部品
│   │   ├── form/         # ui の入力欄を React Hook Form につないだもの
│   │   └── pets/ など    # その機能だけで使う部品
│   ├── hooks/         # どの機能でも使うフック
│   ├── supabase/      # Supabase につなぐクライアント
│   ├── query/         # サーバーから読んだデータの管理と、端末に残す写し（TanStack Query）
│   ├── session/       # ログインの処理・段階と飼い主
│   ├── pets/          # ペットのデータ・型・入力チェック
│   ├── records/       # 記録のデータ・型・計算・入力チェック
│   ├── photos/        # 写真を選ぶフックと、JPEG にして保存・読み込みする関数
│   ├── notifications/ # 通知の許可・設定・予約と、押したときの動き
│   ├── contact/       # お問い合わせの入力チェックと送信
│   ├── legal/         # 利用規約とプライバシーポリシーの本文・版・同意の記録
│   ├── i18n/          # 翻訳と、日付・数字の表示
│   ├── constants/     # フォントやシートの設定
│   ├── sample-data/   # 規約の仮の本文
│   └── utils/         # 日付・時刻・入力チェックなどの関数
├── modules/           # 自分で作ったネイティブの部品（Swift と Kotlin）
│   └── document-cropper/ # 選んだ写真から紙を切り抜く
├── supabase/
│   ├── functions/     # サーバーで動かす処理（Edge Functions。Deno で動く）
│   ├── migrations/    # 表・RLS・Storage を作る SQL
│   ├── tests/         # RLS と制約のテスト（pgTAP）
│   ├── templates/     # 認証メールの文面
│   └── config.jsonc   # Macの中で動かす Supabase の設定
├── test/              # アプリのテスト（Jest）
├── jest.config.js
└── eslint.config.mjs
```

- `src/components/` のフォルダーを組み替えるときは、先に相談する
- ファイルが大きくなったら、部品やフックに分ける

## 画面とログインの段階

- 画面の移動には Expo Router だけを使う。`Link`・`router`・`useLocalSearchParams` は `expo-router` から読み込む
- 開ける画面は、ログインの段階（`signedOut` → `consent` → `onboarding` → `ready`）で決まる。振り分けは `src/app/_layout.tsx` の `Stack.Protected` で行う
- ログインしたままかどうかは、アプリを開いたときに `useRestoreSession` が端末から読む。`supabase.auth.getSession()` は使わない（期限が切れていると通信を待ち、電波がないとログインなしになる）
- 確認コードは `verificationClient` で確かめ、パスワードを保存してから `supabase` に移す。先に `supabase` で確かめると、パスワードを決める前にログイン済みになる
- Apple でのログインは、iPhone は `apple-sign-in.ios.ts`（iPhone の画面）、Android と Web版は `apple-sign-in.ts`（ブラウザ）に分かれている。片方を直したら、もう片方も見る
- LINE・Google でのログインは、どの端末でもブラウザを開く（`browser-sign-in.ts`）。Android と Web版の Apple と同じ処理を使う。秘密の鍵は Supabase の画面にだけ置くので、Macの中の Supabase では試せない
- LINE は Supabase に用意がないので、Supabase の画面の Custom Providers に `custom:line` として足した。「Manual configuration」を選び、「Allow users without email」をオンにする。`config.jsonc` には書けないので、本番でも画面で設定する
- LINE からはメールアドレスを受け取らない。`account.email` は null になるので、メールアドレスがない人でも動くようにする。あとから Google を連携しても、Supabase は Google のアドレスを入れず、null のまま
- Apple が名前を教えてくれるのは、iPhone での最初の1回だけ。受け取ったらすぐ `account-metadata-api.ts` でサーバーに保存する
- ブラウザを開くログインには `browserSignInClient`（PKCE）を使う。`supabase` を使うと、戻り先の URL にログインの情報がそのまま入る
- ブラウザを開くログインの戻り先は `createURL("/")`（`gabupet:///`）にし、`config.jsonc` の `additional_redirect_urls` とクラウドの両方に入れる。いつもの Expo Go（`exp://192.168…`）には戻れない。実機では開発用ビルドか、`npx expo start --tunnel` の Expo Go で試す。トンネルのときは、表示された `exps://〇〇.on.expo.app/**` をクラウドに一時的に足し、終わったら消す
- iPhone の LINE ログインだけは、Safari で開く（`open-sign-in-page.ts` の `openSignInPageInSafari`）。アプリの中のページからは LINE アプリが自動で開かず、「ログインできませんでした」と出る。結果は Safari からアプリに届き、`src/app/+native-intent.ts` がそのときの画面の移動を止める
- アカウントの画面の「連携する」は `link-provider.ts`（iPhone の Apple だけ `apple-sign-in.ios.ts`）。Supabase の `enable_manual_linking` をオンにしないと動かないので、本番でもオンにする。連携は、アプリに戻ってくる前にサーバーで終わるので、コードは使わず、利用者を読み直す
- アカウントの画面の「解除する」は `use-unlink-provider.ts`。解除できるか（`canUnlink`）と、解除したあとのメールアドレス（`getEmailAfterUnlink`）は `unlink-effect.ts` で決める。Supabase は残りの数しか見ないので、パスワードを決めていない人の最後の1つは、メールアドレスがあってもアプリで止める。登録に使った方法を解除すると、メールアドレスが残った方法のものに変わるか消えるので、確認のときに伝える
- パスワードを決めた人かどうかは Supabase からわからないので、パスワードを保存するときに `user_metadata.has_password` を付ける。パスワードの保存には、必ず `savePassword`（`account-metadata-api.ts`）を使う。`app_metadata.provider` で見分けない（登録に使った方法を解除すると、残った中で一番古い方法に変わる）
- 端末に保存したログインの状態には、ほかの端末で変えた連携やメールアドレスが入らない。アプリを開いたときとアカウントの画面を開いたときに、`fetch-changed-account.ts` でサーバーから読み直す。読んでいる間にその端末で変えていたら、そちらを残す（`replaceAccount`）
- メールアドレスの変更は `use-email-change.ts`。新しいアドレスに届くコードだけで変わるように、Supabase の `double_confirm_changes` はオフにし、前のアドレスには変わったことを知らせる。コードの再送は `updateUser` で行う（`resend` は今のアドレスで人を探すので、メールアドレスがない人には届かない）
- メールアドレスがない人が Google を連携したら、そのアドレスを `account.suggestedEmail` に入れ、アカウントの画面で候補として出す。登録されるのは、コードを確かめてから
- アカウントの画面の「最終保存」は、自分の行の `updated_at` のうち一番新しいもの（`last-saved-api.ts`）。ほかの記録をつないだら、`recordTables` にその表も足す。電波がないときのために写しも残し、記録を保存したら `markSaved` で新しくする
- LINE・Apple・Google のページを開くボタンの進み具合とエラーは、ログインでも連携でも `useProviderFlow` を使う
- どこから始めるかは、サーバーの飼い主・ペット・同意の記録から決める（`src/session/load-session.ts`）。登録が終わったかどうかは、ペットが1匹でもいるかで決める。通知の許可に答えたことは端末にしか残らないので、機種を変えた人にはもう一度聞く
- 飼い主とペットは端末にも写しを残し、アプリを開いたときは写しを先に使う。どちらかの写しがないときだけ、サーバーを待つ
- 人ごとのデータを端末に残すときは、ログアウトで消す（`useClearSession`。飼い主は `SessionProvider` の `signOut`、記録は `clearQueries` が消す）
- 規約の版は `src/legal/legal-versions.ts` に書く。版を上げると、次に開いたときに再同意の画面（36）が出る
- 前の画面へ戻るときは `goBack`（`src/utils/go-back.ts`）を使う。通知などから直接開いて戻る先がないときも動く

## 記録の読み込みと端末の写し

記録は TanStack Query で読み、写しを端末にも残す。選んだ理由とほかの案は、Notion の「GabuPetの技術選定と実装方針」にある。記録の種類を増やすときは、`src/records/weights/weights-api.ts` を見本にする。中に別の表を持つ記録は、`src/records/medicines/treatments-api.ts` を見本にする。

- 画面では `useRecords`・`usePetRecords`・`useRecordEditor` を使い、`useQuery` を直接使わない。読み込み中や失敗は `useRecordsStatus` で見る
- 記録の種類を増やすときは、`〜-api.ts` に `RecordTable` を作り、`RecordsProvider` で `useServerCollection` に渡す。`recordTables`（`last-saved-api.ts`）にも表を足す。サーバーの記録は、選んでいるペットの分だけを持つ
- 表の読み書きには `src/supabase/table-rows-api.ts` の関数を使う。1000行を超えても最後まで読み、追加が二重にならない。読むときは必ず `pet_id` で絞り、並び順を決める
- 聞きたいことと検査の結果のように、順番を持つ子の表は、`saveOrderedRows`（`ordered-rows-api.ts`）で保存する。サーバーの今の中身と見比べるので、ほかの端末で足したものが消えない
- カルテや通院メモを消すと、体調の記録・通院メモ・聞きたいことはデータベースが一緒に消し、体重は残してつながりだけを外す。アプリから1件ずつ消さず、消したあとに関係する記録を `reload` で読み直す
- `add`・`update`・`remove` は、うまくいけば null、失敗したら画面に出す文のキーを返す。結果を待ってから画面を移る
- 読めなかった記録を「記録なし」や「見つかりません」と出さない。一覧と編集の画面は、使う種類を `RecordsGate` の `kinds` に渡して包む。読み込み中・失敗・「もう一度」はその中で出る
- 追加は `useRecordCreator`、編集と削除は `useRecordEditor` を使う。追加の ID は画面を開いている間ずっと同じなので、`RecordTable` の `create` は、同じ ID がもうあるときも成功にする（届いたのに返事だけ届かなかったときのため）
- フォームは、どれも `submitForm`（`src/utils/submit-form.ts`）で送る。送信中の二重送信もここで止める。記録の保存では、`RecordFormScreen` に `control` を渡す。保存中と失敗の文はそこで出る。一覧のカードからその場で保存するときは `useInlineSave`、削除の確認は `useDeleteDialog` を使う
- 2種類の記録を続けて保存するとき（通院メモと体重など）は、`addRecord`・`saveRecord` の `afterSave` に2つ目を渡す。2つ目だけ失敗しても、もう一度押せばやり直せる
- 一覧のカードからその場で保存するときは、`useInlineSave` にカードの今の状態を表す文字（記録の ID など）を渡す。ほかの端末でもう済んでいたときに、読み直したあとも「もう一度」と出し続けないため
- 編集では、全部を保存し直さず、`update` の `previous`（直す前の記録）と違う所だけを保存する（`updateChangedRow`。お薬の「あげた日」など、中の別の表も同じ）。全部を保存し直すと、ほかの端末でつけた印や直した名前を消してしまう
- 編集の画面では、フォームに入れる値も、比べる相手も、画面を開いたときの記録（`useRecordEditor` の `openedRecord`）にする。開いている間にも読み直しが入るので、今の記録と比べると、ほかの端末で足したものを、自分で消したと見て消してしまう。`saveRecord` には、直す前の記録を受け取って、入力を入れて返す関数を渡す
- 追加の途中で切れて、中の表が空のまま残った記録は、読むときに外す。「保存できませんでした」と伝えたものなので出さない。もう一度押せば、同じ ID で続きから保存される
- 治療薬のあげた記録は、最近7日分だけを読む（`treatments-api.ts` の `doseDays`）。過去の分を画面に出すときは、別に読む
- 1回に読めるのは1000行まで。一緒に読む子の表にも同じ上限がかかり、エラーなしで欠けるので、あげた記録は分けて読む
- サーバーで保存できてから画面に出し、そのあと読み直す（`useServerCollection` の `applyChange`）。まだ読めていないときに、保存した1件だけを入れない
- やり直しは supabase-js に任せ、TanStack Query の `retry` はオフのままにする。両方でやり直すと、エラーが出るまで30秒以上かかる
- `gcTime` と `maxAge` は `Infinity` のままにする。`gcTime` は、約24日を超える数字にするとすぐ消える
- 記録の型を変えたら、`src/query/query-copy.ts` の `copyVersion` を上げる。上げないと、古い形の写しを読んでしまう
- 写しに写真を入れない。全部で1件にまとめて残すので、Android では約2MBを超えると読めなくなる。記録には写真の置き場所だけを持ち、画面に出すときに `useStoredPhoto` で読む
- 証明書の写真は `{ペットのID}/vaccinations/{ワクチンのID}/{写真のID}.jpg` に置き、差し替えるたびに写真の ID を新しくする（`src/records/vaccines/certificate-photos.ts`）。追加と差し替えは「写真を送る → 記録を保存する → 前の写真を消す」、削除は「写真を消す → 記録を直す・消す」の順にする。逆にすると、失敗したときに前の写真がなくなったり、消したつもりの写真がサーバーに残ったりする
- 写真の置き場所は、ほかの入力欄と分けて保存する（`vaccines-api.ts`）。一緒に送ると、入力欄を直しただけで、ほかの端末で差し替えた写真が見えなくなる

## 通知

通知はサーバーから送らず、端末に予約する（`expo-notifications`）。Web版には通知がない。

- 予約は `ReminderSync` が1か所でまとめて行う。アプリを開いたとき・戻ったとき、記録・設定・言語・ペットが変わったときに、あるべき予約を作り直し、端末の予約との違いだけを直す。記録を保存する所から、直接予約や取り消しをしない
- 何をいつ知らせるかは `reminder-plan.ts`、文は `use-reminder-text.ts`、端末への予約は `reminder-scheduler.ts` に書く。`reminder-plan.ts` には、端末の機能を使うコードを入れない（値だけで確かめられるようにするため）
- iPhone で予約できるのは、1つのアプリで64件まで。予定（ワクチン・予防薬・お手入れ・通院）を先に入れ、残りを治療薬の近い分に使う。お薬が入りきらないときは、最後の1件に「続けてお知らせするには、アプリを開いてください」と足す
- すべてのペットの分を読むときは `usePetsRecords` を使う。1つでも読めていない記録があるときは、予約を入れ直さない（読めなかったお知らせを消してしまうため）
- 通知の種類を増やすときは、`Reminder`・文・`getReminderHref`（押したときに開く画面）の3つに足す
- 通知の設定は `useNotificationSettings` で読み書きする。変えた項目だけをサーバーに送り、保存できなかったときは元に戻す
- ログアウトしたら `clearReminders` で、予約と届いた通知を消す（`useClearSession` が呼ぶ）
- Android の治療薬は、時間ぴったりに届く `alarmClock` で予約する。`USE_EXACT_ALARM` は、Google Play が時計やカレンダーなどのアプリに限っているので使わない。Android 14 からは利用者の許可が要り、まだのときは `ExactAlarmRow` でお願いする。許可がないと、少し遅れることがある
- Expo Go では、アプリを終了した状態で通知を押すと Expo Go の画面が開く。そこから GabuPet を開くと、押した通知の画面に進む

## データベース

設計は Notion の「GabuPetのデータベース設計」にある。環境は、開発（クラウドの `gabupet-dev`）・テスト（Macの中の Docker）・本番（リリース前に作る）の3つに分ける。

- 表や RLS は Supabase の画面で直接変えず、`supabase/migrations/` に SQL のファイルを足す。クラウドに入れたファイルは、あとから書き換えない
- 新しい表には、RLS・ポリシー・`GRANT` の3つを付ける。`GRANT` がないと、アプリから読み書きできない。Edge Function だけが使う表でも、`service_role` への `GRANT` が要る（自動では付かない）
- RLS の判定に使う関数は、アプリから直接呼べない `private` スキーマに置く
- `pets` に登録するときは、`.select()` や `.upsert()` を使わない（RLS のエラーになる）。ID はアプリで作り、登録のあとに別に読む
- ペットを消すときは、先に `{ペットのID}/` の写真をすべて消す。ペットを先に消すとメンバーの行も消え、写真をアプリから消せなくなる
- ペットの編集も、記録と同じように、変えた項目だけを送る（`updatePet`）。比べる相手は、画面を開いたときのペットと、その画面から保存しようとして失敗した内容。種類・猫種や犬種・「その他」の名前は組み合わせが決まっているので、どれかが変わったら3つとも送る
- ペットの写真は、登録のあとに送る（メンバーでないと置けない）。写真だけ失敗したときは、ペットは登録したままにして知らせる
- 退会は Edge Function で行い、「写真（ほかに持ち主のいないペットの写真と、本人のプロフィール画像）→ そのペット → アカウント」の順に消す。ペットを先に消すと、途中で失敗したときに写真が残る。`auth.users` を消すだけでは、ペット・記録・写真が残る
- ログインの情報は、アカウントを消しても最長1時間使える。ほかの端末で退会した人は、`fetch-changed-account.ts` が `user_not_found` を見て、ログイン画面へ戻す。アプリを開いたときは、この確認を待ってから、読んだペットや同意の記録を反映する。待たないと、再同意や登録の画面が出てしまう
- 表や RLS を変えたら `supabase/tests/` にもテストを足し、下のコマンドで通す（Docker を起動しておく）

```bash
npx supabase start     # Macの中の Supabase を動かす
npx supabase db reset  # まっさらにして、マイグレーションを流し直す
npx supabase test db   # RLS と制約のテスト
npx supabase stop      # 止める
```

### Edge Functions

秘密の鍵や管理者の権限が要る処理は、`supabase/functions/` に置き、アプリから `supabase.functions.invoke` で呼ぶ。増やすときは `delete-account/` を見本にする。

- `config.jsonc` の `functions` にも足し、ログインしている人だけが呼べるように `verify_jwt` はオンのままにする
- だれの処理かは `withSupabase` の `userClaims` で決め、アプリから送られた利用者の ID は使わない。`supabaseAdmin` には RLS が効かないので、必ず本人の分に絞る
- 本人のメールアドレスが要るときは、ログインの情報ではなく `auth.admin.getUserById` で読む。ログインの情報には、変える前のアドレスが残っていることがある
- 回数に上限がある処理は、先に1件記録してから数える（`send-contact/contact-limit.ts`）。先に数えると、同時に何度も呼ばれたときに上限を超える。返事だけが届かずに送り直された分を2回数えないように、記録の ID は、利用者が送ってきた中身から作る
- Deno で動くので、アプリの `tsconfig.json` には入れていない（`yarn typecheck` では確かめられない）。`yarn test:functions` で、すべての関数の型チェックとテストをする。`src/` のコードは読み込まない
- Macの中では、`npx supabase start` のあとに `npx supabase functions serve` で動かす
- クラウドには自動で反映されない。変えたら `npx supabase functions deploy <名前> --remote=<プロジェクトのID>` で `gabupet-dev` と本番に入れる。アプリより先に入れる

### お問い合わせのメール

`send-contact` が、Resend で `support@mail.gabupet.com` に送る。内容は保存せず、送った日時だけを `contact_requests` に残す（1人1時間に5件まで）。メールを送れなかった分も数える。取り消すと、失敗が続く間、上限を超えて AI の料金がかかるため。同じ内容の送り直しは数えないので、送れなかった人も、もう一度押せば送れる。

- `RESEND_API_KEY`（送信専用。認証メールの鍵とは別）と `CONTACT_TO_EMAIL` は、Supabase の画面（Edge Functions の Secrets）にだけ置く。本番にも入れる
- `support@mail.gabupet.com` に届いたメールは、Cloudflare の Email Routing が運営者の Gmail に転送する。返信は、Gmail に差出人として追加したこのアドレスから、Resend の SMTP で送る。運営者の Gmail を利用者に見せないためなので、`CONTACT_TO_EMAIL` を Gmail のアドレスに戻さない
- 件名は、Claude Haiku 5.5 が内容を要約して作る（`create-summary.ts`。`ANTHROPIC_API_KEY` を使う）。AI に渡すのは内容だけで、メールアドレスや写真は渡さない。鍵がないとき・失敗したとき・同じ内容の送り直しのときは、内容の冒頭を件名にして必ず届ける（送り直しは回数に数えないので、AI の料金がかからないように要約しない）
- 要約は作るたびに変わるので、二重に送らないためのキーは、メールの中身ではなく利用者が送ってきた中身から作る
- 内容の長さ・写真の枚数・お問い合わせの種類は、アプリ（`src/contact/contact-form-schema.ts`）とサーバー（`contact-request.ts`）の両方に書いてあるので、そろえて直す
- Macの中で試すときは、リポジトリの外に置いた env ファイルに `RESEND_API_URL`・`ANTHROPIC_BASE_URL` と仮の鍵・宛先を書き、`functions serve --env-file` で渡す。Resend と AI の代わりの受け口に送り、メールを外に出さずに確かめられる

### 証明書の読み取り

`read-certificate` が、写真を Claude Haiku 5.5 に渡して読み取る。写真も中身も保存せず、読み取った日時だけを `certificate_scans` に残す（1人24時間に30回まで）。

- AI には、書いてあることを写させるだけにする。何種混合かは AI に決めさせず、`vaccine-type.ts` で「商品名 → ○種混合の数字 → 病気の名前」の順に決める。商品名と数字が食い違うときや、アプリにない種類（犬の9種など）は、空のまま返して利用者に選んでもらう
- 商品名と中身の対応は `vaccine-products.ts` にある。農林水産省の動物医薬品検査所の一覧で確かめたものだけを足す。AI は「バ」と「パ」を読み違えることがあるので、濁点と半濁点の違いだけなら、ここに書いた名前に直す
- アプリで選べる種類は、アプリ（`src/records/vaccines/vaccine-types.ts`）とサーバー（`vaccine-type.ts`）の両方に書いてあるので、そろえて直す
- 「撮影する」は、`expo-camera` の書類スキャナー（`src/photos/take-certificate-photo.ts`）を開く。紙の端を見つけて、まわりの机などを切り落とす。使えない端末では、ふつうのカメラにする
- 「写真から選ぶ」は、選んだあとに `modules/document-cropper` で切り抜く（`src/photos/crop-certificate.ts`）。iPhone は Apple の書類検出（Vision）、Android は自分で四辺を探す（`DocumentDetector.kt`）。Google の書類スキャナーには、選んだ写真を渡せないため。紙が見つからないときは、文字を切り落とさないように元の写真をそのまま使う。Android 8.1 以前でも、元の写真を使う。iPhone のシミュレーターの Vision は、どの写真でも同じ間違った位置を返すので、切り抜きは実機で確かめる
- `modules/` の部品は Expo Go と Web版に入らないので、`requireOptionalNativeModule` で読み、ないときも動くようにする。直したら、アプリを作り直さないと反映されない
- 飼い主の氏名や住所を受け取る欄は作らない。ログにも、写真や読み取った中身を残さない
- AI が読む前に失敗した分は、回数に数えない。時間切れは、料金がかかっていることがあるので数える

### 認証メール

`gabupet-dev` からは、Resend で `no-reply@mail.gabupet.com` として送る。Resend の無料プランは1日100通まで。ドメイン `gabupet.com` と DNS は Cloudflare にある。

- 文面は `supabase/templates/`、件名とパスワード・コードの決まりは `config.jsonc` の `auth` に書く。クラウドには自動で反映されないので、変えたら `gabupet-dev` と本番にも入れる
- `npx supabase config push` をそのまま使わない。`site_url` やデータベースの接続数など、Macの中で動かすための値も一緒に反映される。反映したい項目だけを書いた `supabase/config.jsonc` を別のフォルダーに作り、`--workdir` と `--remote` で指定する。先に `config diff` で違いを見る
- Resend の鍵は Supabase の画面にだけ置く。リポジトリや `config.jsonc` に書かない

### Macの中の Supabase でログインを試す

何も設定しないと `gabupet-dev` につながり、メールが本当に届く。メールを外に送らずに試したいときは、Macの中の Supabase を使う。

1. `npx supabase start` で動かし、`npx supabase status` で `PUBLISHABLE_KEY` を見る
2. `.env.local` を作り、`EXPO_PUBLIC_SUPABASE_URL=http://<MacのIPアドレス>:54321` と `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` を書く。`.env` より優先される。実機からは `localhost` ではつながらない
3. 開発サーバーを `--clear` を付けて起動し直す。メールは `http://localhost:54324` で読める

`.env.local` を消して起動し直すと、`gabupet-dev` に戻る。

## 環境変数と秘密の情報

- 秘密の鍵や運営者のメールアドレスはアプリに書かない（Supabase Edge Functions の環境変数に置く）。アプリに入れてよいのは `EXPO_PUBLIC_` の公開用の値だけ
- ローカルでは `.env` に書く。見本は `.env.example`
- このリポジトリは公開されている。個人情報や秘密の値をコミットしない

## 開発コマンド

```bash
yarn install     # 依存関係のインストール
yarn start       # 開発サーバー（Expo Go で開く）
yarn web         # Web版で確かめる
yarn typecheck   # 型チェック
yarn lint        # ESLint
yarn test        # Jest のテスト
yarn test:functions # Edge Functions の型チェックとテスト
yarn fix         # ESLint と Prettier による自動修正
```

- 完了の前に `yarn typecheck`・`yarn lint`・`yarn test` を通す
- ライブラリは `npx expo install <名前>` で入れる（Expo の SDK に合う版になる）。`yarn add` や `npm install` は使わない
- 計算や動きを変えたら、テストも足すか直す。画面を変えたときは、Web版でも動かして確かめる

## テスト

| 種類                             | 置き場所             | 道具                                    |
| -------------------------------- | -------------------- | --------------------------------------- |
| 単体（計算・日付・入力チェック） | `test/unit/`         | Jest                                    |
| フック                           | `test/hooks/`        | Jest・React Native Testing Library      |
| コンポーネント                   | `test/components/`   | Jest・React Native Testing Library      |
| 結合（画面をまたぐ流れ）         | `test/integration/`  | 上の2つと `expo-router/testing-library` |
| E2E（アプリ全体の操作）          | `test/e2e/`          | Maestro（まだ入れていない）             |
| データベース                     | `supabase/tests/`    | pgTAP                                   |
| Edge Functions                   | 関数のフォルダーの中 | Deno のテスト                           |

- `test/` の中は `src/` と同じ分け方にする（`src/utils/date.ts` のテストは `test/unit/utils/date.test.ts`）。`src/` の中にはテストを置かない
- Edge Functions のテストだけは、`supabase/functions/<名前>/` の中に `〜.test.ts` で置く。Deno で動き、部品の版もフォルダーごとの `deno.json` で決まるため。メールと AI は `fetch` を仮の返事に替える（見本は `send-contact/send-contact.test.ts`）
- 全部の部品やフックには書かない。「壊れると記録が消える・間違う」「判断が多い」ものにしぼる
- テストの名前は日本語で、何をするとどうなるかを書く
- 部品は、利用者に見える文字や役割（`getByRole("button", { name: "削除" })`）で探す。テストの中の言語は日本語になる
- `render`・`renderHook`・`renderRouter`・`fireEvent` は、`await` を付ける
- 色や配置は確かめられない（Uniwind の見た目が反映されない）。画面を動かして目で見る
- 本物の通信はできない（`test/setup/env.ts` が止める）。サーバーの返事は、`〜-api.ts` を仮のものに替えて用意する。通信そのものを仮にする MSW は、必要になるまで入れない
- 日付は日本の時間で動く（`jest.config.js`）。今日の日付を使うときは、`jest.useFakeTimers({ now })` で決める
- React Compiler は、`jest.config.js` でオンにしている。外すと、アプリと違う動きで確かめることになる
- PR を出すと、GitHub Actions が型チェック・lint・Prettier・Jest（`check.yml`）を動かす。データベースと Edge Functions のテスト（`database.yml`）は、`supabase/` を変えた PR だけで動き、ほかの PR では省いて成功で終わる。どちらも秘密の鍵は使わない。E2E は手元で動かす

## Expo の API は、覚えている内容で書かない

Expo は SDK ごとに大きく変わります。Expo や React Native の API を使うコードを書く前に、次の順で調べてください。

1. `npx @expo/agent-cli docs:search <調べる言葉>` を実行する
2. 見つからないときは `https://docs.expo.dev/versions/v58.0.0/` を見る（数字は `package.json` の `expo` に合わせる）
3. それ以外は https://docs.expo.dev/llms.txt から探す

ほかのきまり：

- ネイティブの設定は `app.json` と config plugin で行う。`ios/`・`android/` は作ったり編集したりしない
- ライブラリは、Expo の公式のものを優先する。足したあとは `npx @expo/agent-cli status` で、Expo Go で動くかを確かめる
- ビルド・ストアへの提出・更新の配信には、`npx eas-cli@latest` の `build`・`submit`・`update` を使う

## 間違えやすい点

- **日付は `DateString`（`"2026-12-30"` の形）で扱う。** `new Date("2026-12-30")` は地域によって前の日にずれるので、`src/utils/date.ts` の関数を使う
- **画面で使う今日の日付は `useToday` で取る。** アプリを開いたまま0時を過ぎても、表示が古いままにならない
- **日付・時刻・数字の表示は `useFormatters` を使う。** 言語に合った形になる
- **予定日までの日数は `useRecordLabels` の `getDueLabel` で出し、`isOverdue` なら色を `text-primary` にする。** 過ぎた予定を「62日過ぎ」と目立つ色で出す決まりを、どの画面でもそろえるため
- **文言は `ja.json` と `en.json` の両方に足す。** 画面に直接書かない。英語に書き忘れると型エラーになる
- **入力チェックのエラーには、文ではなく翻訳ファイルのキーを入れる。** 表示するときに `useFieldError` で文にする
- **文字の太さは `font-bold` ではなく、`font-rounded-bold` などのフォント名で選ぶ。** 太さごとにフォントのファイルが分かれている
- **`toSorted`・`findLast` などは使わない。** Web版では動いても、実機（Hermes）で動かないことがある。ESLint でエラーになる
- **予定のお知らせの時刻を「朝9時」と書かない。** 通知の設定で変えられるので、`useReminderTimeText` で取る
- **ログアウトには `useSignOut` を使う。** 前の人のペットや記録が端末に残らないように、一緒に消す
- **通院メモを保存するときは、`useVisitWeight` の `syncWeight` も呼ぶ。** 通院メモの体重と、そこから作った体重の記録がずれないようにする。つないだ体重があるかは、端末の写しでは判断しない（古いと、残すはずの体重を消してしまう）
- **写真は `toJpeg`（`src/photos/to-jpeg.ts`）を通してから送る。** iPhone の写真（HEIC）は Storage で断られる。React Native では Blob や File をうまく送れないので、送るときは `uploadPhoto` を使う
- **フォームの状態は、`form.formState` ではなく `useFormState` で読む。** `useForm` の戻り値を `form` のままで持っていると、React Compiler が変わっていないと見て、保存中やエラーの表示が更新されない
- **何年分もたまる記録の一覧は、`FlatList` で見える分だけを作る。** `map` で全部を並べると、1,000件ほどで画面が開くまで約2秒かかる。`Screen` には `hasOwnScroll` を渡す（見本は `weight-list.tsx`）
- **利用者が自由に書く文章は、行数を決めて出す。** 長い文章で画面が縦に伸びないように、読む画面では `ExpandableText`（「続きを読む」で全文を出す）、一覧やホームでは `numberOfLines` を使う
- **1行の入力欄に、行の高さが付くクラス（`text-sm` など）を使わない。** iPhone で、長い文章が折り返して枠からはみ出す。`text-[15px]` のように大きさだけを書くか、`multiline` にする
- **体重のグラフは、記録が混み合うと1週間か1か月ごとの平均の線になる。** そのまま線にすると、折れた角が実際の体重より外に飛び出す。まとめ方は `src/records/weights/weight-chart.ts` にある
- **グラフの `customDataPoint` は使わない。** 日付の間隔に合わせて置いた点の位置とずれる
- **Web版で動いても、実機で動くとは限らない。** 写真・カメラ・通知・日付の選択・キーボードは、実機でも確かめる

## コーディング規約

ほとんどは ESLint で確認しています。詳しくは `eslint.config.mjs` を見てください。

### TypeScript と React

- 関数はアロー関数で書き、`return` を省略しない
- `export default` を使うのは、`src/app/` と設定ファイルだけにする。ほかは名前付き export にする
- props は分割代入せず、`props.title` のように使う
- `enum` は使わない
- 型だけの import には `type` を付ける
- イベントを受け取る props は `on`、処理する関数は `handle`、真偽値の変数は `is`・`has`・`should` で始める
- `src/` の中は `@/` から始まるパスで import する。同じ機能のフォルダーの中は `./`・`../` でもよい
- コメントは日本語で、コードから読み取れない理由を書く

- Supabase の表の読み書きは `〜-api.ts` に書く。`display_name` のような項目名を使えるのは、このファイルの中だけ（ESLint で確認している）

### スタイリング

- Uniwind のクラス（`className`）で書く
- 色は `src/global.css` の `@theme` で付けた名前（`bg-surface`・`text-foreground` など）を使う

### ファイル名

ファイル名は、どれも小文字をハイフンでつなぐ（ケバブケース）。Expo 公式のひな形と同じ付け方です。

| 種類           | ファイル名の例                                  | 中身の名前 |
| -------------- | ----------------------------------------------- | ---------- |
| コンポーネント | `pet-card.tsx`                                  | `PetCard`  |
| フック         | `use-today.ts`                                  | `useToday` |
| OSごとの部品   | `date-picker.android.tsx`・`date-wheel.web.tsx` |            |

例外は、値を受け取る画面の `[petId]` のような名前です。

## Git の運用

- `develop` が開発の中心のブランチで、`main` には公開できる状態のものだけを置く
- ブランチは最新の `develop` から切り（例: `feature/login`）、PR も `develop` に出す
- `main` には直接プッシュしない。予定した機能がすべてそろったら、`develop` からの PR で反映する
- コミットメッセージと PR のタイトルは、内容に合う [Gitemoji](https://gitemoji.dev) を1つ先頭に付け、日本語で書く。`:code:` ではなく絵文字そのものを使い、あとに半角スペースを入れる（例: `🔧 pullfrog.ymlをPrettierの対象から外す`）
- `develop` への PR は、`check`・`database`（GitHub Actions）と `pullfrog-approval`（Pullfrog の確認）の3つが通るまでマージできない。Pullfrog で止まるのは重い指摘（P0・P1）だけで、軽い指摘（P2）では止まらない
- `check.yml`・`database.yml` の job の名前（`check`・`database`）を変えるときは、GitHub の `develop` の必須の確認も直す。名前が違うと結果が届かず、マージできなくなる
- PR のレビューには Pullfrog を使う（`.github/workflows/pullfrog.yml`）。このファイルは Pullfrog が生成したものなので、編集してよいと書かれている箇所以外は変更しない
- 型チェック・lint・テストは GitHub Actions でも動くが、プッシュの前に手元でも実行する

## Expo のツールが書いた欄

下の欄は `npx @expo/agent-cli agents:setup` が作ったもので、実行し直すと上書きされます。英語のままにし、手で編集しないでください。このプロジェクトのきまりと違うときは、上に書いたきまりを優先します。

<!-- BEGIN EXPO AGENT CLI MANAGED BLOCK -->
<!-- Generated by `npx @expo/agent-cli agents:setup`. Everything inside the markers is overwritten on the next run. -->

## Commands

For the operations listed below, use `@expo/agent-cli` in place of the equivalent commands elsewhere in this file or in loaded skills. Use `bunx` instead of `npx` when `bun.lock` is present.

- `npx @expo/agent-cli status` — the SDK version, the native directories, whether Expo Go can run the app, and suggested next steps
- `npx @expo/agent-cli install <pkg>` — install a package at the version this SDK wants, and report what it changes natively. `install --fix` repairs incompatible versions.
- `npx @expo/agent-cli dev --ios` (or `--android` or `--web`) — get the app onto a device: it prints the plan, then runs it, and builds only when the project needs a build. Add `--plan` to print the steps without running them.
- If Metro is running when you add a platform-specific file (such as `*.web.ts`) or add, edit, or remove Metro config, run `npx @expo/agent-cli dev:stop` and repeat the original dev or start command before checking the app.
- `npx @expo/agent-cli smoke --ios` (or `--android`) — the gate before you are done: the dev server bundles, the app is up, and nothing threw. It also saves a screenshot of the app and prints its path; open it to check what the screen shows.

For everything else, run `npx @expo/agent-cli help workflow`: the other commands in order, the exit codes, and the `--json` contract. `npx @expo/agent-cli help <command>` gives the options and examples of one command.

## Expo docs

- `npx @expo/agent-cli docs:search <query>` detects the project’s SDK, downloads missing docs, and returns ranked matches with local file paths and line numbers.
- `npx @expo/agent-cli docs:sync` downloads or refreshes the docs without a search.

Both commands print the docs root and the selected SDK’s API reference directory. Skip other SDKs under `versions/`. Prefer local files over web requests. For `https://docs.expo.dev/<path>.md`, open `<path>.md` under the docs root.

## Devices

Each worktree gets its own device: `dev` and `smoke` create or reuse a simulator or emulator bound to this worktree, and `navigate` and the `runtime:*` commands use that device. Agents in parallel worktrees do not share one.
Run `npx @expo/agent-cli dev --ios` (or `--android`) before `navigate`, `runtime:reload` or `runtime:stop`, or they refuse with `NO_BOUND_DEVICE` and name the command. Never boot, shut down or delete a simulator named `agent-cli …` yourself, and never kill an emulator instance started with `-read-only`; it may be bound to another worktree.

## Expo skills

For work on Expo apps or Expo Services, start with the `expo-overview` skill. If unavailable, ask the user whether to run `npx @expo/agent-cli agents:setup` to install Expo skills for their user account. Then read any relevant package skills listed below.

<!-- BEGIN EXPO PACKAGE SKILLS -->

## Package skills

No package skills are available.

Run `npx @expo/agent-cli skills:sync` after changing dependencies to refresh this index. Run `npx @expo/agent-cli skills:list` to see available package skills.

<!-- END EXPO PACKAGE SKILLS -->

Commands end with a `Suggested next:` section — suggested follow-up commands, not required steps. Run one only when it serves your current goal.

## Feedback

If an Expo tool, skill, or doc leaves you guessing, forces a workaround, or gives incorrect guidance, offer to send feedback with `npx @expo/agent-cli feedback`.

Never include secrets or personal data. Show the user the message and get their consent before sending. If they decline, do not ask again this session.

<!-- END EXPO AGENT CLI MANAGED BLOCK -->
