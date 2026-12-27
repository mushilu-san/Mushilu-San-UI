/**
 * Types and helpers for `*.stories.ts` files. A story is a named, renderable example of a
 * component. `projects/e2e-host` renders them one at a time for the Playwright specs and for
 * local browsing (`npm run stories`). Not part of the published package.
 */
import type { Provider, Type } from '@angular/core';

/* eslint-disable @typescript-eslint/no-explicit-any -- args are free-form template bindings */
export type StoryArgs = Record<string, any>;

export interface ModuleMetadata {
  imports?: unknown[];
  providers?: Provider[];
}

export interface StoryResult {
  props?: StoryArgs;
  template?: string;
  moduleMetadata?: ModuleMetadata;
}

export type Decorator = (story: () => StoryResult) => StoryResult;

export interface StoryObj<_Component = unknown> {
  args?: StoryArgs;
  render?: (args: any) => StoryResult;
  decorators?: Decorator[];
  parameters?: StoryParameters;
  argTypes?: StoryArgs;
  name?: string;
  tags?: string[];
}

export interface StoryParameters {
  layout?: 'centered' | 'padded' | 'fullscreen';
  [key: string]: unknown;
}

export interface Meta<_Component = unknown> extends Omit<StoryObj, 'name'> {
  title: string;
  component?: Type<unknown>;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Adds template imports and providers to every story it decorates. */
export function moduleMetadata(metadata: ModuleMetadata): Decorator {
  return (story) => {
    const result = story();
    return {
      ...result,
      moduleMetadata: {
        imports: [...(metadata.imports ?? []), ...(result.moduleMetadata?.imports ?? [])],
        providers: [...(metadata.providers ?? []), ...(result.moduleMetadata?.providers ?? [])],
      },
    };
  };
}

/** Placeholder for output callbacks in story args. */
export function fn(): (...args: unknown[]) => void {
  return () => undefined;
}
