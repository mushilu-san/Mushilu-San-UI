import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { Kbd } from '../public-api';

const meta: Meta = {
  title: 'Primitives/Kbd',
  component: Kbd,
  decorators: [moduleMetadata({ imports: [Kbd] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {},
    template: `<p>Press <kbd muiKbd>Ctrl</kbd> + <kbd muiKbd>K</kbd> to search.</p>`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {},
    template: `<p>Press <kbd muiKbd>Ctrl</kbd> + <kbd muiKbd>K</kbd> to search.</p>`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {},
    template: `<p>Press <kbd muiKbd>Ctrl</kbd> + <kbd muiKbd>K</kbd> to search.</p>`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {},
    template: `<div style="max-width:343px"><p>Press <kbd muiKbd>Ctrl</kbd> + <kbd muiKbd>K</kbd> to search.</p></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
