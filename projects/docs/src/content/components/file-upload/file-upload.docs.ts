import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'file-upload',
  name: 'File upload',
  group: 'forms',
  selector: 'mui-file-upload',
  apiClasses: ['FileUpload'],
  summary: 'A dropzone with click to browse, validation, previews and progress.',
  description: [
    'Bind `[(value)]` or a form control to an array of files. `accept`, `maxSize` and `maxFiles` reject files and emit `rejected`. Check files again on the server.',
  ],
  whenToUse: ['Attaching documents or images to a form.'],
  whenNotToUse: [{ text: 'A path or URL typed by hand. Use an input.' }],
  demos: [
    {
      id: 'file-upload-basic',
      title: 'Basic',
      component: () => import('./demos/file-upload-basic.demo').then((m) => m.FileUploadBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [
      {
        element: 'input',
        role: 'file input',
        notes: 'Native control, named by the dropzone text.',
      },
      { element: 'errors', role: 'alert', notes: 'Rejected files are announced.' },
    ],
    keyboard: [
      { keys: 'Tab', action: 'Focuses the dropzone.' },
      { keys: 'Enter / Space', action: 'Opens the file picker.' },
    ],
    notes: ['Dragging is optional: everything works by keyboard.'],
  },
  tokens: ['--mui-color-input-border', '--mui-color-primary-subtle', '--mui-color-danger'],
};
