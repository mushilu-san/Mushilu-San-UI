import { test, expect } from '@playwright/test';
import { gotoStory } from './helpers/story';

test('Rating: primary interaction', async ({ page }) => {
  const frame = await gotoStory(page, 'forms-rating--default');
  const f = frame.getByRole('slider', { name: 'Your rating' });
  await f.focus();
  await page.keyboard.press('ArrowRight');
  await expect(f).toHaveAttribute('aria-valuenow', '0.5');
});
