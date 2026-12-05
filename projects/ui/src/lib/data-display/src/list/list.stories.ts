import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { List, ListItem } from '../public-api';

const meta: Meta = {
  title: 'Data Display/List',
  component: List,
  decorators: [moduleMetadata({ imports: [List, ListItem] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {},
    template: `<mui-list aria-label="Files"><mui-list-item title="report.pdf" description="2 MB" /><mui-list-item title="notes.txt" description="4 KB" /></mui-list>`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {},
    template: `<mui-list aria-label="Files"><mui-list-item title="report.pdf" description="2 MB" /><mui-list-item title="notes.txt" description="4 KB" /></mui-list>`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {},
    template: `<mui-list aria-label="Files"><mui-list-item title="report.pdf" description="2 MB" /><mui-list-item title="notes.txt" description="4 KB" /></mui-list>`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {},
    template: `<div style="max-width:343px"><mui-list aria-label="Files"><mui-list-item title="report.pdf" description="2 MB" /><mui-list-item title="notes.txt" description="4 KB" /></mui-list></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
