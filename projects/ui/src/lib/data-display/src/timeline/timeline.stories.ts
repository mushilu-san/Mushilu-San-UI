import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { Timeline, TimelineItem } from '../public-api';

const meta: Meta = {
  title: 'Data Display/Timeline',
  component: Timeline,
  decorators: [moduleMetadata({ imports: [Timeline, TimelineItem] })],
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {},
    template: `<mui-timeline aria-label="History"><mui-timeline-item time="May" heading="Created" /><mui-timeline-item time="June" heading="Released" /></mui-timeline>`,
  }),
};

export const Interactive: Story = {
  render: () => ({
    props: {},
    template: `<mui-timeline aria-label="History"><mui-timeline-item time="May" heading="Created" /><mui-timeline-item time="June" heading="Released" /></mui-timeline>`,
  }),
};

export const Accessibility: Story = {
  render: () => ({
    props: {},
    template: `<mui-timeline aria-label="History"><mui-timeline-item time="May" heading="Created" /><mui-timeline-item time="June" heading="Released" /></mui-timeline>`,
  }),
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  render: () => ({
    props: {},
    template: `<div style="max-width:343px"><mui-timeline aria-label="History"><mui-timeline-item time="May" heading="Created" /><mui-timeline-item time="June" heading="Released" /></mui-timeline></div>`,
  }),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
