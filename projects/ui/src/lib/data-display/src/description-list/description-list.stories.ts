import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { DescriptionList } from '../public-api';

const meta: Meta = {
  title: 'Data Display/DescriptionList',
  component: DescriptionList,
  decorators: [moduleMetadata({ imports: [DescriptionList] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {
      items: [
        { term: 'Plan', description: 'Pro' },
        { term: 'Seats', description: 12 },
      ],
    },
    template: `<mui-description-list [items]="items" />`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {
      items: [
        { term: 'Plan', description: 'Pro' },
        { term: 'Seats', description: 12 },
      ],
    },
    template: `<mui-description-list [items]="items" />`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {
      items: [
        { term: 'Plan', description: 'Pro' },
        { term: 'Seats', description: 12 },
      ],
    },
    template: `<mui-description-list [items]="items" />`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {
      items: [
        { term: 'Plan', description: 'Pro' },
        { term: 'Seats', description: 12 },
      ],
    },
    template: `<div style="max-width:343px"><mui-description-list [items]="items" /></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
