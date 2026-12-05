import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { TimePicker } from '../public-api';

const meta: Meta = {
  title: 'Forms/TimePicker',
  component: TimePicker,
  decorators: [moduleMetadata({ imports: [TimePicker] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {},
    template: `<mui-time-picker label="Start time" minuteStep="15" />`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {},
    template: `<mui-time-picker label="Start time" minuteStep="15" />`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {},
    template: `<mui-time-picker label="Start time" minuteStep="15" />`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {},
    template: `<div style="max-width:343px"><mui-time-picker label="Start time" minuteStep="15" /></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
