import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { accessibilityTags, mockReviewAssets, openReviews } from './review-fixtures';

test('selects, replaces, and clears one rating while preserving the total', async ({ page }) => {
  await mockReviewAssets(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const dialog = await openReviews(page);
  const rows = dialog.getByRole('list', { name: 'Reviews', exact: true }).getByRole('listitem');
  const excellent = dialog.getByRole('radio', { name: /^Excellent/ });
  const good = dialog.getByRole('radio', { name: /^Good/ });

  await dialog.getByText('Excellent', { exact: true }).click();
  await expect(excellent).toBeChecked();
  await expect(excellent).toBeFocused();
  await expect(rows).toHaveCount(12);
  await expect(rows.getByText('5/5', { exact: true })).toHaveCount(12);
  await dialog.getByText('Excellent', { exact: true }).click();
  await expect(excellent).toBeChecked();

  await page.keyboard.press('ArrowDown');
  await expect(good).toBeChecked();
  await expect(excellent).not.toBeChecked();
  await expect(rows.getByText('4/5', { exact: true })).toHaveCount(12);
  await expect(dialog.getByText('Based on 62 reviews')).toBeVisible();
  await expect(dialog.getByRole('status')).toHaveText('22 reviews match Good.');

  await dialog.getByRole('button', { name: 'Clear filter' }).click();
  await expect(good).not.toBeChecked();
  await expect(good).toBeFocused();
  await expect(dialog.getByRole('button', { name: 'Clear filter' })).toHaveCount(0);
  await expect(rows.first().getByRole('heading')).toHaveText('Lilia McKnight');
  await expect(dialog.getByRole('status')).toHaveText('Filter cleared. 62 reviews.');
});

test('distinguishes a selectable zero bar from a product with disabled bands', async ({ page }) => {
  await mockReviewAssets(page);
  await page.goto('/');
  const dialog = await openReviews(page);
  await dialog.getByText('Poor', { exact: true }).click();
  await expect(dialog.getByRole('radio', { name: /^Poor/ })).toBeChecked();
  await expect(dialog.getByText('No reviews match this rating', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('status')).toHaveText('No reviews match Poor.');
  await expect(dialog.getByText('Based on 62 reviews')).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Clear filter' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: /Show .* more/ })).toHaveCount(0);
  expect((await new AxeBuilder({ page }).withTags(accessibilityTags).analyze()).violations).toEqual([]);

  await dialog.getByRole('button', { name: 'Close reviews' }).click();
  await openReviews(page, 'city-quilted-jacket');
  const bands = dialog.getByRole('radio');
  await expect(bands).toHaveCount(5);
  for (const band of await bands.all()) await expect(band).toBeDisabled();
  await expect(dialog.getByText('No reviews yet!')).toBeVisible();
});
