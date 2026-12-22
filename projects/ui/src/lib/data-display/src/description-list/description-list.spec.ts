import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/angular';
import { renderComponent, renderTemplate } from '../../../../core/testing';
import { DescriptionList } from './description-list';

describe('DescriptionList', () => {
  it('renders terms and descriptions as a dl', async () => {
    await renderComponent(DescriptionList, {
      inputs: { items: [{ term: 'Plan', description: 'Pro' }] },
    });
    expect(document.querySelector('dl dt')).toHaveTextContent('Plan');
    expect(document.querySelector('dl dd')).toHaveTextContent('Pro');
  });

  it('renders a template for rich descriptions', async () => {
    await renderTemplate(
      `<ng-template #chips let-item><ul><li>Angular</li><li>Nx</li></ul></ng-template>
       <mui-description-list [items]="[{ term: 'Skills', description: '', content: chips }]" />`,
      { imports: [DescriptionList] },
    );
    expect(document.querySelector('dd ul')).toBeInTheDocument();
    expect(screen.getByText('Nx')).toBeInTheDocument();
  });
});
