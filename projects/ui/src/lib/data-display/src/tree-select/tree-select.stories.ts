import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { TreeSelect } from '../public-api';

const meta: Meta = {
  title: 'Data Display/TreeSelect',
  component: TreeSelect,
  decorators: [moduleMetadata({ imports: [TreeSelect] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {
      nodes: [
        { id: 'src', label: 'src', children: [{ id: 'main', label: 'main.ts' }] },
        { id: 'readme', label: 'README.md' },
      ],
    },
    template: `<mui-tree-select label="File" [nodes]="nodes" />`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {
      nodes: [
        { id: 'src', label: 'src', children: [{ id: 'main', label: 'main.ts' }] },
        { id: 'readme', label: 'README.md' },
      ],
    },
    template: `<mui-tree-select label="File" [nodes]="nodes" />`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {
      nodes: [
        { id: 'src', label: 'src', children: [{ id: 'main', label: 'main.ts' }] },
        { id: 'readme', label: 'README.md' },
      ],
    },
    template: `<mui-tree-select label="File" [nodes]="nodes" />`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {
      nodes: [
        { id: 'src', label: 'src', children: [{ id: 'main', label: 'main.ts' }] },
        { id: 'readme', label: 'README.md' },
      ],
    },
    template: `<div style="max-width:343px"><mui-tree-select label="File" [nodes]="nodes" /></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
