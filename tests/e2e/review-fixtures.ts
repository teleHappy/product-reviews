import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

const avatarGif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

export async function mockReviewAssets(page: Page, avatarFailure = false) {
  await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
  await page.route(/https:\/\/[^/]+\.supabase\.co\//, (route) =>
    avatarFailure ? route.abort() : route.fulfill({ contentType: 'image/gif', body: avatarGif }),
  );
}

export async function openReviews(page: Page, product = 'voyager-hoodie') {
  await page.getByRole('combobox', { name: 'Product', exact: true }).selectOption(product);
  await page.getByRole('button', { name: 'View reviews' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  return dialog;
}

export const accessibilityTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
