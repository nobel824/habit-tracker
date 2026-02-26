# クイックスタートガイド

開発サーバーは既に起動しています！ http://localhost:3000 でアクセス可能です。

## 次のステップ

### 1. Supabaseのセットアップが必要です

現在、`.env.local` にはデフォルトのSupabase CLI設定が入っていますが、実際にSupabaseを起動する必要があります。

#### オプションA: ローカルSupabase（推奨）

\`\`\`bash
# Supabase CLIをインストール
npm install -g supabase

# Supabaseを初期化・起動
npx supabase init
npx supabase start
\`\`\`

起動後、表示される情報を `.env.local` に反映してください：
- `API URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role key` → `SUPABASE_SERVICE_ROLE_KEY`

マイグレーションを適用：

\`\`\`bash
# Supabase Studioを開く
open http://127.0.0.1:54323

# SQL Editorで以下のファイルを順番に実行
# 1. supabase/migrations/001_init_schema.sql
# 2. supabase/migrations/002_rls_policies.sql
\`\`\`

#### オプションB: Supabase Cloud

1. https://supabase.com でプロジェクトを作成
2. Settings → API から認証情報を取得
3. `.env.local` を更新
4. SQL Editorでマイグレーションファイルを実行

### 2. 開発サーバーを再起動

\`.env.local\` を更新したら、開発サーバーを再起動してください：

\`\`\`bash
# Ctrl+C で現在のサーバーを停止
# その後、再度起動
npm run dev
\`\`\`

### 3. アプリを使ってみる

1. http://localhost:3000 を開く
2. 「無料で始める」をクリック
3. メールアドレスとパスワードでサインアップ
4. 習慣を追加して、チェックインを試してみましょう！

## 実装済みの機能

✅ Phase 1-4が完了しています：
- 認証（サインアップ・ログイン・ログアウト）
- 習慣CRUD（作成・一覧・更新・削除・アーカイブ）
- チェックイン（当日±7日の編集、トグル）
- 可視化（達成率、連続記録、統計パネル）
- 無料枠制限（3習慣まで）

## トラブルシューティング

### Supabaseに接続できない

認証ページでエラーが出る場合：
- Supabase CLIが起動しているか確認: \`npx supabase status\`
- `.env.local` の値が正しいか確認
- 開発サーバーを再起動

### RLSエラー（403 Forbidden）

- マイグレーションファイルが実行されているか確認
- Supabase Studio (http://127.0.0.1:54323) でポリシーが存在するか確認

## 開発コマンド

\`\`\`bash
# 開発サーバー起動
npm run dev

# 型チェック
npm run type-check

# 単体テスト
npm run test

# ビルド
npm run build
\`\`\`

## 詳細情報

- README.md: 詳細なセットアップガイド
- CLAUDE.md: 開発コンテキスト・アーキテクチャ
