import { test, expect } from '@playwright/test';
import { gotoStory } from './helpers/story';

test('Tree: arrows expand and move focus', async ({ page }) => {
  const frame = await gotoStory(page, 'data-display-tree--default');
  await frame.getByRole('treeitem', { name: /src/ }).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(frame.getByRole('treeitem', { name: /main.ts/ })).toBeFocused();
});
