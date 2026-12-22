import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { Heading } from './heading';

const meta: Meta = {
  title: 'Data Display/Heading',
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [Heading] })],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    template: `<h2 muiHeading>Section title</h2><h3 muiHeading size="h4">Smaller sub-section</h3>`,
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
