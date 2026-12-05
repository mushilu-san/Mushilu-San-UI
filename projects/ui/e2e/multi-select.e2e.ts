import { test, expect } from '@playwright/test';
import { gotoStory } from './helpers/story';

test('MultiSelect: keyboard pick, Escape closes and focus stays', async ({ page }) => {
  const frame = await gotoStory(page, 'forms-multiselect--default');
  const input = frame.getByRole('combobox', { name: 'Countries' });
  await input.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(frame.getByRole('button', { name: 'Remove Israel' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await expect(input).toBeFocused();
});
