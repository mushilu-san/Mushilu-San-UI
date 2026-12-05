import { test, expect } from '@playwright/test';
import { gotoStory } from './helpers/story';

test('TreeSelect: focus moves in, Escape closes and returns focus', async ({ page }) => {
  const frame = await gotoStory(page, 'data-display-treeselect--default');
  const trigger = frame.getByRole('button', { name: /File/ });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(frame.getByRole('treeitem', { name: /src/ })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
