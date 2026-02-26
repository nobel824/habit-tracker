import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Note: This test requires a running Supabase instance
    // For local development, use Supabase CLI: npx supabase start
  });

  test('should show landing page with signup and login links', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: '習慣トラッカー' })).toBeVisible();
    await expect(page.getByRole('link', { name: '無料で始める' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'ログイン' })).toBeVisible();
  });

  test('should navigate to signup page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: '無料で始める' }).click();

    await expect(page).toHaveURL('/signup');
    await expect(page.getByRole('heading', { name: '新規登録' })).toBeVisible();
  });

  test('should navigate to login page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'ログイン' }).click();

    await expect(page).toHaveURL('/login');
    await expect(page.getByRole('heading', { name: 'ログイン' })).toBeVisible();
  });

  test('should show validation for empty signup form', async ({ page }) => {
    await page.goto('/signup');

    const submitButton = page.getByRole('button', { name: '登録する' });
    await submitButton.click();

    // HTML5 validation will prevent submission
    const emailInput = page.getByLabel('メールアドレス');
    await expect(emailInput).toBeFocused();
  });

  test('should navigate between login and signup pages', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('link', { name: 'アカウントをお持ちでない方はこちら' }).click();

    await expect(page).toHaveURL('/signup');

    await page.getByRole('link', { name: '既にアカウントをお持ちの方はこちら' }).click();
    await expect(page).toHaveURL('/login');
  });

  // Note: Full signup/login tests require Supabase to be running
  // Uncomment these tests when running with actual Supabase instance

  /*
  test('should signup new user and redirect to dashboard', async ({ page }) => {
    const testEmail = `test-${Date.now()}@example.com`;
    const testPassword = 'password123';

    await page.goto('/signup');

    await page.getByLabel('メールアドレス').fill(testEmail);
    await page.getByLabel(/パスワード/).fill(testPassword);
    await page.getByRole('button', { name: '登録する' }).click();

    // Wait for redirect to dashboard
    await expect(page).toHaveURL('/dashboard', { timeout: 5000 });
    await expect(page.getByText(testEmail)).toBeVisible();
  });

  test('should login existing user', async ({ page }) => {
    // This test assumes the user from previous test exists
    const testEmail = 'existing@example.com';
    const testPassword = 'password123';

    await page.goto('/login');

    await page.getByLabel('メールアドレス').fill(testEmail);
    await page.getByLabel('パスワード').fill(testPassword);
    await page.getByRole('button', { name: 'ログイン' }).click();

    await expect(page).toHaveURL('/dashboard', { timeout: 5000 });
    await expect(page.getByText(testEmail)).toBeVisible();
  });

  test('should logout user', async ({ page, context }) => {
    // Login first
    await page.goto('/login');
    await page.getByLabel('メールアドレス').fill('existing@example.com');
    await page.getByLabel('パスワード').fill('password123');
    await page.getByRole('button', { name: 'ログイン' }).click();

    await expect(page).toHaveURL('/dashboard');

    // Logout
    await page.getByRole('button', { name: 'ログアウト' }).click();

    await expect(page).toHaveURL('/login');
  });
  */
});
