import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { Meta as MetaLine } from './meta';

const meta: Meta = {
  title: 'Primitives/Meta',
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [MetaLine] })],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    template: `<mui-meta><time datetime="2026-05-04">4 May 2026</time><span>Updated 6 May</span><span>5 min read</span></mui-meta>`,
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
