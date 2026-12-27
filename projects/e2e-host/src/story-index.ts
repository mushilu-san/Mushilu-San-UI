import type { Meta, StoryObj } from '../../ui/src/story';

export interface StoryEntry {
  id: string;
  meta: Meta;
  story: StoryObj;
}

const kebab = (name: string): string =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .toLowerCase();

/** `{ title: 'Forms/InputOtp' }` + `export const WithValue` → `forms-inputotp--with-value`. */
export function indexStories(modules: readonly object[]): StoryEntry[] {
  return modules.flatMap((mod) => {
    const { default: meta, ...stories } = mod as { default: Meta } & Record<string, StoryObj>;
    const prefix = meta.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return Object.entries(stories).map(([name, story]) => ({
      id: `${prefix}--${kebab(name)}`,
      meta,
      story,
    }));
  });
}
