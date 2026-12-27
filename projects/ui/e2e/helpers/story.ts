import type { Page } from '@playwright/test';

/** Where a spec looks for the rendered story. The story is the whole page. */
export type StoryRoot = Page;

/**
 * Open a story in the story host (`projects/e2e-host`) and wait for Angular to bootstrap.
 * `globals` sets the theme or direction, e.g. `direction:rtl`.
 */
export async function gotoStory(page: Page, id: string, globals?: string): Promise<StoryRoot> {
  await page.goto(`/?id=${id}${globals ? `&globals=${globals}` : ''}`);
  await page.locator('[ng-version]').waitFor({ state: 'attached', timeout: 20_000 });
  return page;
}
