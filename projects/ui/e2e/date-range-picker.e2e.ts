import { test, expect } from '@playwright/test';
import { gotoStory } from './helpers/story';

test('DateRangePicker: Escape closes the calendar and returns focus', async ({ page }) => {
  const frame = await gotoStory(page, 'forms-daterangepicker--default');
  const trigger = frame.getByRole('button', { name: /Start date/ });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(frame.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
