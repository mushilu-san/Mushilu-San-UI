import type { Meta, StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import { AppShell } from './app-shell';

const ITEMS = [
  { key: 'home', label: 'Home' },
  { key: 'people', label: 'People' },
  { key: 'reports', label: 'Reports' },
];

const meta: Meta<AppShell> = {
  title: 'Layout/AppShell',
  component: AppShell,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { navItems: ITEMS, current: 'home', heading: 'Dashboard', navigate: fn() },
  render: (args) => ({
    props: args,
    template: `<mui-app-shell [navItems]="navItems" [current]="current" [heading]="heading" [dir]="dir" [lang]="lang" (navigate)="navigate($event)">
      <strong muiShellBrand>Acme</strong>
      <button muiShellActions type="button">Sign out</button>
      <p>Page content</p>
    </mui-app-shell>`,
  }),
};
export default meta;
type Story = StoryObj<AppShell>;

export const Default: Story = {};

export const RightToLeft: Story = {
  args: {
    dir: 'rtl',
    lang: 'he-IL',
    heading: 'לוח בקרה',
    navLabel: 'ניווט ראשי',
    skipLabel: 'דלג לתוכן',
    navItems: [
      { key: 'home', label: 'בית' },
      { key: 'people', label: 'אנשים' },
      { key: 'reports', label: 'דוחות' },
    ],
  },
};

export const Interactive: Story = {};

export const Accessibility: Story = { parameters: { a11y: { disable: false } } };

export const MobilePreview: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
