# Supabase ローカルセットアップ（Docker使用）

## 前提条件

Dockerが必要です。インストールしていない場合：

1. https://www.docker.com/products/docker-desktop からDocker Desktopをダウンロード
2. インストールして起動
3. Docker Desktopが起動していることを確認（メニューバーにクジラアイコンが表示される）

## セットアップ手順

### 1. Docker Desktopを起動

Docker Desktopを開いて起動を待ちます（初回は数分かかることがあります）

### 2. Supabaseを初期化・起動

\`\`\`bash
# Supabaseを初期化
npx supabase init

# Supabaseを起動（初回は10分程度かかる場合があります）
npx supabase start
\`\`\`

起動が完了すると、以下のような情報が表示されます：

\`\`\`
API URL: http://127.0.0.1:54321
anon key: eyJhbGc...（長い文字列）
service_role key: eyJhbGc...（長い文字列）
Studio URL: http://127.0.0.1:54323
\`\`\`

### 3. .env.local を更新

表示された値を使って、`.env.local` を更新：

\`\`\`env
# Supabase（上で表示された値を使用）
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...（anon keyの値）
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...（service_role keyの値）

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

Supabase Studioを開きます：

\`\`\`bash
open http://127.0.0.1:54323
\`\`\`

または http://127.0.0.1:54323 をブラウザで開いて：

1. 左メニューの「SQL Editor」をクリック
2. 「New query」をクリック
3. `supabase/migrations/001_init_schema.sql` の内容を全てコピー＆ペースト
4. 「Run」をクリック
5. もう一度「New query」をクリック
6. `supabase/migrations/002_rls_policies.sql` の内容を全てコピー＆ペースト
7. 「Run」をクリック

### 5. 開発サーバーを再起動

\`\`\`bash
# Ctrl+C で現在のサーバーを停止
# その後、再度起動
npm run dev
\`\`\`

### 6. 完了！

http://localhost:3000 を開いて使い始めましょう！

## よく使うコマンド

\`\`\`bash
# Supabaseの状態確認
npx supabase status

# Supabase停止
npx supabase stop

# Supabase起動
npx supabase start

# データベースリセット（全データ削除）
npx supabase db reset
\`\`\`

## トラブルシューティング

### Dockerエラーが出る

- Docker Desktopが起動しているか確認
- Docker Desktopを再起動してみる

### ポートが使用中エラー

他のアプリが54321ポートを使用している可能性があります：

\`\`\`bash
# ポートを使用しているプロセスを確認
lsof -i :54321

# 強制停止
npx supabase stop --no-backup
npx supabase start
\`\`\`
