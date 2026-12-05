import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NumberInput } from '../public-api';

const meta: Meta = {
  title: 'Forms/NumberInput',
  component: NumberInput,
  decorators: [moduleMetadata({ imports: [NumberInput] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {},
    template: `<mui-number-input label="Quantity" [min]="0" [max]="10" />`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {},
    template: `<mui-number-input label="Quantity" [min]="0" [max]="10" />`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {},
    template: `<mui-number-input label="Quantity" [min]="0" [max]="10" />`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {},
    template: `<div style="max-width:343px"><mui-number-input label="Quantity" [min]="0" [max]="10" /></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
