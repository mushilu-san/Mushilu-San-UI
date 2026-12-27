import type { Page } from '@playwright/test';
import { PlaywrightHarnessEnvironment } from '@ngx-playwright/test';
import type {
  ComponentHarness,
  ComponentHarnessConstructor,
  HarnessLoader,
} from '@angular/cdk/testing';
import { gotoStory, type StoryRoot } from './story';

/**
 * Navigate to a story and return a CDK HarnessLoader rooted at the document.
 *
 * We construct `PlaywrightHarnessEnvironment` directly, bypassing the `@ngx-playwright/test`
 * fixtures, so automatic Angular-stabilization polling is never registered. That matters
 * because this library is zoneless (no Testability to poll).
 */
export async function gotoStoryWithHarness(
  page: Page,
  id: string,
): Promise<{ frame: StoryRoot; loader: HarnessLoader }> {
  const frame = await gotoStory(page, id);
  const documentRoot = frame.locator(':root');
  const loader: HarnessLoader = new PlaywrightHarnessEnvironment(page, {}, documentRoot);
  return { frame, loader };
}

export type { ComponentHarness, ComponentHarnessConstructor, HarnessLoader };
