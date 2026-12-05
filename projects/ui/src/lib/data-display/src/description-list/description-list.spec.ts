import { describe, expect, it } from 'vitest';
import { renderComponent } from '../../../../core/testing';
import { DescriptionList } from './description-list';

describe('DescriptionList', () => {
  it('renders terms and descriptions as a dl', async () => {
    await renderComponent(DescriptionList, {
      inputs: { items: [{ term: 'Plan', description: 'Pro' }] },
    });
    expect(document.querySelector('dl dt')).toHaveTextContent('Plan');
    expect(document.querySelector('dl dd')).toHaveTextContent('Pro');
  });
});
