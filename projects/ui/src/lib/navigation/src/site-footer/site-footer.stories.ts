import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { SiteFooter } from './site-footer';

const meta: Meta = {
  title: 'Navigation/Site Footer',
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [SiteFooter] })],
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    template: `<mui-site-footer>
      <p slot="about">A blog about building things.</p>
      <nav slot="links" aria-label="Sections"><a href="#">Articles</a><a href="#">Projects</a></nav>
      <a slot="legal" href="#">Privacy</a>
      <span slot="copyright">© 2026</span>
    </mui-site-footer>`,
  }),
};

export const Accessibility: Story = {
  ...Default,
  parameters: { a11y: { disable: false } },
};

export const MobilePreview: Story = {
  ...Default,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
