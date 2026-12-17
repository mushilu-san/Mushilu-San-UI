import type { Meta, StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import { StatusGrid } from './status-grid';
import type { StatusGridStatus } from './status-grid.types';

const STATUSES: StatusGridStatus[] = [
  { value: 'yes', label: 'Yes', color: 'success', symbol: '✓' },
  { value: 'no', label: 'No', color: 'danger', symbol: '✗' },
  { value: 'maybe', label: 'Maybe', color: 'warning', symbol: '?' },
];
const ROWS = [
  { id: 'r1', label: 'Alice Chen' },
  { id: 'r2', label: 'Bob Martinez' },
  { id: 'r3', label: 'Carol Smith' },
];
const COLUMNS = [
  { key: '2027-02-08', label: 'Mon 8' },
  { key: '2027-02-09', label: 'Tue 9' },
  { key: '2027-02-10', label: 'Wed 10' },
];
const CELLS = {
  r1: { '2027-02-08': 'yes', '2027-02-09': 'no' },
  r2: { '2027-02-08': 'yes', '2027-02-10': 'maybe' },
};

const meta: Meta<StatusGrid> = {
  title: 'Data Display/StatusGrid',
  component: StatusGrid,
  tags: ['autodocs'],
  args: {
    cellChange: fn(),
    columnSet: fn(),
    rows: ROWS,
    columns: COLUMNS,
    statuses: STATUSES,
    cells: CELLS,
  },
};
export default meta;
type Story = StoryObj<StatusGrid>;

export const Default: Story = {};

export const ReadOnly: Story = { args: { readonly: true } };

export const WithoutCounts: Story = { args: { showCounts: false } };

export const Interactive: Story = { args: { caption: 'Availability' } };

export const Accessibility: Story = {
  parameters: { a11y: { disable: false } },
  args: { caption: 'Availability by day' },
};

export const MobilePreview: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
