import { expect, test } from '@playwright/test';
import { mockReviewAssets, openReviews } from './review-fixtures';

test('appends all desktop batches in order and focuses the first review in the final batch', async ({ page }) => {
  await mockReviewAssets(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const dialog = await openReviews(page);
  const rows = dialog.getByRole('list', { name: 'Reviews', exact: true }).getByRole('listitem');
  const showTwelve = dialog.getByRole('button', { name: 'Show 12 more reviews' });
  await expect(rows).toHaveCount(12);
  await showTwelve.focus();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Close reviews' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(showTwelve).toBeFocused();
  const initialHeadings = await rows.getByRole('heading').allTextContents();

  for (const shown of [24, 36, 48, 60]) {
    await showTwelve.click();
    await expect(rows).toHaveCount(shown);
  }
  const lastButton = dialog.getByRole('button', { name: 'Show 2 more reviews' });
  await expect(lastButton).toBeFocused();
  await lastButton.press('Enter');
  await expect(rows).toHaveCount(62);
  await expect(lastButton).toHaveCount(0);
  await expect(rows.nth(60).getByRole('heading')).toBeFocused();
  await expect(dialog.getByRole('status')).toHaveText('2 reviews added. 62 shown.');
  const headings = await rows.getByRole('heading').allTextContents();
  expect(headings.slice(0, 12)).toEqual(initialHeadings);
  const dates = await rows.locator('time').evaluateAll((items) => items.map((item) => item.getAttribute('datetime') ?? ''));
  expect(dates).toEqual([...dates].sort().reverse());
  const keys = await rows.evaluateAll((items) => items.map((item) => item.getAttribute('data-review-index')));
  expect(new Set(keys).size).toBe(62);
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Close reviews' })).toBeFocused();
});

test('updates the untouched batch on resize and retains an expanded count', async ({ page }) => {
  await mockReviewAssets(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const dialog = await openReviews(page);
  const rows = dialog.getByRole('list', { name: 'Reviews', exact: true }).getByRole('listitem');

  await expect(rows).toHaveCount(10);
  await page.setViewportSize({ width: 1024, height: 812 });
  await expect(rows).toHaveCount(12);
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(rows).toHaveCount(10);
  await dialog.getByRole('button', { name: 'Show 10 more reviews' }).click();
  await expect(rows).toHaveCount(20);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(rows).toHaveCount(20);
  await expect(dialog.getByRole('button', { name: 'Show 12 more reviews' })).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  await dialog.getByText('Average', { exact: true }).click();
  await expect(rows).toHaveCount(10);
  const lastButton = dialog.getByRole('button', { name: 'Show 2 more reviews' });
  await lastButton.focus();
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(rows).toHaveCount(12);
  await expect(lastButton).toHaveCount(0);
  await expect(dialog.getByRole('heading', { name: 'Reviews', exact: true })).toBeFocused();
});

test('resets expansion after a different filter, clear, or new dialog session', async ({ page }) => {
  await mockReviewAssets(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const dialog = await openReviews(page);
  const rows = dialog.getByRole('list', { name: 'Reviews', exact: true }).getByRole('listitem');
  const showTwelve = dialog.getByRole('button', { name: 'Show 12 more reviews' });
  await showTwelve.click();
  await expect(rows).toHaveCount(24);
  await dialog.getByText('Excellent', { exact: true }).click();
  await expect(rows.getByText('5/5', { exact: true })).toHaveCount(12);
  await showTwelve.click();
  await expect(rows).toHaveCount(24);
  await dialog.getByText('Excellent', { exact: true }).click();
  await expect(rows).toHaveCount(24);
  await dialog.getByText('Good', { exact: true }).click();
  await expect(rows.getByText('4/5', { exact: true })).toHaveCount(12);
  await dialog.getByRole('button', { name: 'Show 10 more reviews' }).click();
  await expect(rows).toHaveCount(22);
  await dialog.getByRole('button', { name: 'Clear filter' }).click();
  await expect(rows).toHaveCount(12);
  await showTwelve.click();
  await dialog.getByRole('button', { name: 'Close reviews' }).click();
  await openReviews(page, 'city-quilted-jacket');
  await expect(rows).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Close reviews' }).click();
  await openReviews(page);
  await expect(rows).toHaveCount(12);
});

test('shows the exact five-review and singular final labels', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tests/e2e/fixtures/review-batches.html');
  const dialog = await openReviews(page, 'seventeen');
  const rows = dialog.getByRole('list', { name: 'Reviews', exact: true }).getByRole('listitem');

  await dialog.getByRole('button', { name: 'Show 5 more reviews' }).click();
  await expect(rows).toHaveCount(17);
  await expect(dialog.getByRole('heading', { name: 'Reviewer 13' })).toBeFocused();
  await expect(dialog.getByRole('button', { name: /Show .* more/ })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Close reviews' }).click();

  await openReviews(page, 'thirteen');
  await dialog.getByRole('button', { name: 'Show 1 more review', exact: true }).click();
  await expect(rows).toHaveCount(13);
  await expect(dialog.getByRole('status')).toHaveText('1 review added. 13 shown.');
  await expect(dialog.getByRole('button', { name: /Show .* more/ })).toHaveCount(0);
});
