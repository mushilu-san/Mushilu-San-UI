import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { CodeBlock } from './code-block';

const meta: Meta = {
  title: 'Primitives/Code Block',
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [CodeBlock] })],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: { html: '<p>Install:</p><pre tabindex="0"><code>npm i @mushilu-san/ui</code></pre>' },
    template: `<div muiCodeBlock [innerHTML]="html"></div>`,
  }),
};

export const Accessibility: Story = {
  ...Default,
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  ...Default,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
