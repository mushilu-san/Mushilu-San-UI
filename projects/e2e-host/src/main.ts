// Renders one library story per page load: `/?id=forms-input--default`. Without an id it lists
// every story. Optional: `&globals=theme:dark;direction:rtl`, `&args=variant:ghost;disabled:true`
// (only for stories that bind their args) and `&toolbar=1` for on-page controls.
import '@angular/compiler';
import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { STORY_MODULES } from './generated/stories';
import { renderStory } from './render-story';
import { indexStories } from './story-index';
import { addToolbar } from './toolbar';
import { parseArgs, parsePairs } from './url-params';

const params = new URLSearchParams(location.search);
const globals = parsePairs(params.get('globals'));
document.documentElement.setAttribute('data-theme', globals['theme'] ?? 'light');
document.documentElement.dir = globals['direction'] === 'rtl' ? 'rtl' : 'ltr';

const stories = indexStories(STORY_MODULES);
const id = params.get('id');

if (id) {
  const entry = stories.find((s) => s.id === id);
  if (!entry) throw new Error(`Unknown story: ${id}`);
  const layout = entry.story.parameters?.layout ?? entry.meta.parameters?.layout ?? 'centered';
  document.body.className = `layout-${layout}`;
  if (params.has('toolbar')) addToolbar(params);
  bootstrapApplication(renderStory(entry, parseArgs(params.get('args'))), {
    providers: [provideZonelessChangeDetection()],
  }).catch((error: unknown) => console.error(error));
} else {
  const list = document.createElement('ul');
  for (const story of stories) {
    const link = document.createElement('a');
    link.href = `?id=${story.id}&toolbar=1`;
    link.textContent = `${story.meta.title} · ${story.id.split('--')[1]}`;
    list.appendChild(document.createElement('li')).appendChild(link);
  }
  document.body.className = 'layout-padded';
  document.body.replaceChildren(list);
}
