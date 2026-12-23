import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { Hero } from '../public-api';

const meta: Meta = {
  title: 'Layout/Hero',
  component: Hero,
  decorators: [moduleMetadata({ imports: [Hero] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    template: `<mui-hero heading="Ada Lovelace" headline="Engineer" tagline="I build things."></mui-hero>`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    template: `<mui-hero heading="Ada Lovelace" headline="Engineer" tagline="I build things."></mui-hero>`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    template: `<mui-hero heading="Ada Lovelace" headline="Engineer" tagline="I build things."></mui-hero>`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    template: `<mui-hero heading="Ada Lovelace" headline="Engineer" tagline="I build things."></mui-hero>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
