# Supabase Cloud セットアップ（5分で完了）

Dockerなしで今すぐ使えます！

## 手順

### 1. Supabaseプロジェクトを作成

1. https://supabase.com にアクセス
2. 「Start your project」をクリック
3. GitHubでログイン（または新規アカウント作成）
4. 「New project」をクリック
5. プロジェクト名を入力（例: habit-tracker）
6. データベースパスワードを設定（安全な場所にメモ）
7. リージョンを選択（Tokyo推奨）
8. 「Create new project」をクリック

### 2. 認証情報を取得

プロジェクトが作成されたら：

1. 左メニューの「Project Settings」（歯車アイコン）をクリック
2. 「API」をクリック
3. 以下の値をコピー：
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public**: `eyJhbGc...`（長い文字列）
   - **service_role**: `eyJhbGc...`（長い文字列、下にスクロール）

### 3. .env.local を更新

プロジェクトルートの `.env.local` ファイルを開いて、以下を更新：

\`\`\`env
# Supabase（上でコピーした値を貼り付け）
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...（anon publicの値）
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...（service_roleの値）

# これ以下は変更不要
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_STRIPE_PRICE_PRO=price_test_your_price_id
NEXT_PUBLIC_SITE_URL=http://localhost:3000
REMINDER_DEFAULT_HOUR=20
FREE_TIER_HABIT_LIMIT=3
RESEND_API_KEY=re_your_resend_api_key
CRON_SECRET=local-dev-secret
\`\`\`

### 4. DBマイグレーションを実行

1. Supabaseダッシュボードで「SQL Editor」をクリック
2. 「New query」をクリック
3. `supabase/migrations/001_init_schema.sql` の内容を全てコピー＆ペースト
4. 「Run」をクリック
5. もう一度「New query」をクリック
6. `supabase/migrations/002_rls_policies.sql` の内容を全てコピー＆ペースト
7. 「Run」をクリック

### 5. 開発サーバーを再起動

ターミナルで：

\`\`\`bash
# Ctrl+C で現在のサーバーを停止
# その後、再度起動
npm run dev
\`\`\`

### 6. 完了！

http://localhost:3000 を開いて：
1. 「無料で始める」をクリック
2. メールアドレスとパスワードでサインアップ
3. 習慣を追加してみましょう！

## トラブルシューティング

### サインアップ後、メール確認が必要と表示される

Supabaseダッシュボード → Authentication → Settings → Email Auth で：
- 「Enable email confirmations」を**オフ**にする
- 保存して再度サインアップ

### RLSエラー（403 Forbidden）

- SQL Editorでマイグレーションファイルが正しく実行されたか確認
- Database → Policies でポリシーが存在するか確認
