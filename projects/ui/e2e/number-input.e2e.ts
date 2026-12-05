import { test, expect } from '@playwright/test';
import { gotoStory } from './helpers/story';

test('NumberInput: primary interaction', async ({ page }) => {
  const frame = await gotoStory(page, 'forms-numberinput--default');
  const f = frame.getByRole('spinbutton', { name: 'Quantity' });
  await f.focus();
  await page.keyboard.press('ArrowUp');
  await expect(f).toHaveAttribute('aria-valuenow', '1');
});
