import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FileUpload } from '../public-api';

const meta: Meta = {
  title: 'Forms/FileUpload',
  component: FileUpload,
  decorators: [moduleMetadata({ imports: [FileUpload] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {},
    template: `<mui-file-upload multiple accept="image/*,.pdf" maxSize="5242880">Images or PDF, up to 5 MB</mui-file-upload>`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {},
    template: `<mui-file-upload multiple accept="image/*,.pdf" maxSize="5242880">Images or PDF, up to 5 MB</mui-file-upload>`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {},
    template: `<mui-file-upload multiple accept="image/*,.pdf" maxSize="5242880">Images or PDF, up to 5 MB</mui-file-upload>`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {},
    template: `<div style="max-width:343px"><mui-file-upload multiple accept="image/*,.pdf" maxSize="5242880">Images or PDF, up to 5 MB</mui-file-upload></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
