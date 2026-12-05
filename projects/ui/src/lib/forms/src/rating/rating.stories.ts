import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { Rating } from '../public-api';

const meta: Meta = {
  title: 'Forms/Rating',
  component: Rating,
  decorators: [moduleMetadata({ imports: [Rating] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {},
    template: `<mui-rating label="Your rating" half />`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {},
    template: `<mui-rating label="Your rating" half />`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {},
    template: `<mui-rating label="Your rating" half />`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {},
    template: `<div style="max-width:343px"><mui-rating label="Your rating" half /></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
