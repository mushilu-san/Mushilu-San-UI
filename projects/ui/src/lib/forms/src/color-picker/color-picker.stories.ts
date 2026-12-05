import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { ColorPicker } from '../public-api';

const meta: Meta = {
  title: 'Forms/ColorPicker',
  component: ColorPicker,
  decorators: [moduleMetadata({ imports: [ColorPicker] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {},
    template: `<mui-color-picker label="Color" />`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {},
    template: `<mui-color-picker label="Color" />`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {},
    template: `<mui-color-picker label="Color" />`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {},
    template: `<div style="max-width:343px"><mui-color-picker label="Color" /></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
