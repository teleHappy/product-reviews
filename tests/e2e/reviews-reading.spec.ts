import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { accessibilityTags, mockReviewAssets, openReviews } from './review-fixtures';

test('opens the Voyager summary and first desktop batch in recorded order', async ({ page }) => {
  await mockReviewAssets(page);
  let releaseAvatar!: () => void;
  const avatarResponse = new Promise<void>((resolve) => { releaseAvatar = resolve; });
  await page.route('**/lilia-mcknight.jpg', async (route) => {
    await avatarResponse;
    await route.fallback();
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const dialog = await openReviews(page);
  await expect(dialog).toHaveAccessibleName('Voyager Hoodie reviews');
  await expect(dialog.getByText('Based on 62 reviews')).toBeVisible();
  await expect(dialog.getByText('4.1', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('list', { name: 'Reviews', exact: true }).getByRole('listitem')).toHaveCount(12);
  const first = dialog.getByRole('list', { name: 'Reviews', exact: true }).getByRole('listitem').first();
  await expect(first.getByRole('heading')).toHaveText('Lilia McKnight');
  try {
    await expect(first.getByText('LM', { exact: true })).toBeVisible();
    await expect(first.locator('img')).toHaveCSS('opacity', '0');
  } finally {
    releaseAvatar();
  }
  await expect(first.locator('img')).toBeVisible();
  await expect.poll(() => first.locator('img').evaluate((image) =>
    image instanceof HTMLImageElement ? image.naturalWidth : 0,
  )).toBeGreaterThan(0);
  await expect(first.getByText('LM', { exact: true })).toHaveCount(0);
  await expect(first.locator('img')).toHaveCSS('opacity', '1');
  await expect(dialog.getByText('NC', { exact: true })).toBeVisible();
  const ratingOnly = dialog.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Darren Holmes' }) });
  await expect(ratingOnly).toContainText('March 8, 2024');
  await expect(ratingOnly).toContainText('5/5');
  await expect(ratingOnly.locator('.review-card__text')).toHaveCount(0);
  await expect(dialog.getByText('39%', { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(accessibilityTags).analyze()).violations).toEqual([]);
});

test('shows the no-reviews state and restores focus on dismissal', async ({ page }) => {
  await mockReviewAssets(page);
  await page.goto('/');
  const dialog = await openReviews(page, 'city-quilted-jacket');
  await expect(dialog.getByRole('heading', { name: 'City Quilted Jacket reviews' })).toBeFocused();
  await expect(dialog.getByText('No reviews yet!')).toBeVisible();
  await expect(dialog.getByText('0%', { exact: true })).toHaveCount(5);
  await expect(dialog.getByRole('list', { name: 'Reviews', exact: true })).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: /Show .* more/ })).toHaveCount(0);
  expect((await new AxeBuilder({ page }).withTags(accessibilityTags).analyze()).violations).toEqual([]);
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Close reviews' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Close reviews' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Close reviews' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'View reviews' })).toBeFocused();
  await openReviews(page);
  await dialog.getByRole('button', { name: 'Close reviews' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'View reviews' })).toBeFocused();
});

test('uses a ten-review batch at both narrow widths and falls back after an avatar error', async ({ page }) => {
  await mockReviewAssets(page, true);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const dialog = await openReviews(page);
  const rows = dialog.getByRole('list', { name: 'Reviews', exact: true }).getByRole('listitem');
  await expect(rows).toHaveCount(10);
  await expect(rows.first().getByText('LM', { exact: true })).toBeVisible();
  await expect(rows.first().locator('img')).toHaveCount(0);
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(rows).toHaveCount(10);
  expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
});
