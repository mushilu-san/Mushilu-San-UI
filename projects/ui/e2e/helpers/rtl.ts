import type { Page } from '@playwright/test';
import { gotoStory, type StoryRoot } from './story';

/** Open a story right-to-left, and wait until `<html dir="rtl">` is applied. */
export async function gotoStoryRtl(page: Page, id: string): Promise<StoryRoot> {
  await gotoStory(page, id, 'direction:rtl');
  await page.locator('html[dir="rtl"]').waitFor({ state: 'attached', timeout: 10_000 });
  return page;
}
