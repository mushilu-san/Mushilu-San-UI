import { Component, reflectComponentType, type Type } from '@angular/core';
import type { StoryResult } from '../../ui/src/story';
import type { StoryEntry } from './story-index';

/** Turns a story into a standalone root component (compiled at runtime by the JIT compiler). */
export function renderStory(
  { meta, story }: StoryEntry,
  overrides: Record<string, unknown> = {},
): Type<unknown> {
  const args = { ...meta.args, ...story.args, ...overrides };
  const render = story.render ?? meta.render ?? ((a) => ({ props: a }));
  let run = (): StoryResult => render(args);
  for (const decorator of [...(story.decorators ?? []), ...(meta.decorators ?? [])]) {
    const inner = run;
    run = () => decorator(inner);
  }
  const { props = {}, template, moduleMetadata } = run();

  const imports = [...(moduleMetadata?.imports ?? [])];
  if (meta.component && !imports.includes(meta.component)) imports.push(meta.component);

  class StoryRoot {
    constructor() {
      Object.assign(this, props);
    }
  }
  return Component({
    selector: 'story-root',
    template: template ?? defaultTemplate(meta.component, props),
    imports: imports as Type<unknown>[],
    providers: moduleMetadata?.providers ?? [],
  })(StoryRoot);
}

/** For stories without a template: the component itself, with every matching input bound. */
function defaultTemplate(component: Type<unknown> | undefined, props: object): string {
  const info = component && reflectComponentType(component);
  if (!info) throw new Error('A story without a template needs `meta.component`.');
  const tag = info.selector.split(',')[0].trim();
  const bindings = info.inputs
    .filter((input) => input.templateName in props)
    .map((input) => `[${input.templateName}]="${input.propName}"`)
    .join(' ');
  return `<${tag} ${bindings}></${tag}>`;
}
