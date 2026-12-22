import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { EntryCard } from './entry-card';

const meta: Meta = {
  title: 'Data Display/Entry Card',
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [EntryCard] })],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    template: `<mui-entry-card heading="Signals in practice" href="#" summary="What changed after a year of signals." style="max-width: 24rem">
      <span slot="meta">4 May · Angular</span>
    </mui-entry-card>`,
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
