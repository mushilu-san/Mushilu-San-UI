import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { MultiSelect } from '../public-api';

const meta: Meta = {
  title: 'Forms/MultiSelect',
  component: MultiSelect,
  decorators: [moduleMetadata({ imports: [MultiSelect] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {
      options: [
        { value: 'il', label: 'Israel' },
        { value: 'it', label: 'Italy' },
        { value: 'fr', label: 'France' },
      ],
    },
    template: `<mui-multi-select label="Countries" placeholder="Pick countries" [options]="options" clearable />`,
  }),
};

export const Creatable: Story = {
  render: () => ({
    props: {
      options: [
        { value: 'il', label: 'Israel' },
        { value: 'it', label: 'Italy' },
        { value: 'fr', label: 'France' },
      ],
    },
    template: `<mui-multi-select label="Tags" placeholder="Type and press Enter" creatable clearable />`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {
      options: [
        { value: 'il', label: 'Israel' },
        { value: 'it', label: 'Italy' },
        { value: 'fr', label: 'France' },
      ],
    },
    template: `<mui-multi-select label="Countries" placeholder="Pick countries" [options]="options" clearable />`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {
      options: [
        { value: 'il', label: 'Israel' },
        { value: 'it', label: 'Italy' },
        { value: 'fr', label: 'France' },
      ],
    },
    template: `<mui-multi-select label="Countries" placeholder="Pick countries" [options]="options" clearable />`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {
      options: [
        { value: 'il', label: 'Israel' },
        { value: 'it', label: 'Italy' },
        { value: 'fr', label: 'France' },
      ],
    },
    template: `<div style="max-width:343px"><mui-multi-select label="Countries" placeholder="Pick countries" [options]="options" clearable /></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
