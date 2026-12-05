import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PageHeader } from '../public-api';

const meta: Meta = {
  title: 'Layout/PageHeader',
  component: PageHeader,
  decorators: [moduleMetadata({ imports: [PageHeader] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {},
    template: `<mui-page-header heading="Members" description="People with access." />`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {},
    template: `<mui-page-header heading="Members" description="People with access." />`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {},
    template: `<mui-page-header heading="Members" description="People with access." />`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {},
    template: `<div style="max-width:343px"><mui-page-header heading="Members" description="People with access." /></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
