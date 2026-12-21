import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { Toc } from './toc';

const meta: Meta = {
  title: 'Navigation/Table of Contents',
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [Toc] })],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {
      items: [
        { id: 'a', text: 'Introduction', depth: 2 },
        { id: 'b', text: 'Details', depth: 3 },
      ],
    },
    template: `<mui-toc [items]="items" collapsible />`,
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
