import { screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { Hero } from './hero';

describe('Hero', () => {
  it('renders an h1 with headline, tagline and slots', async () => {
    await renderTemplate(
      '<mui-hero heading="Ada" headline="Engineer" tagline="Builds things"><span slot="facts">Remote</span><a slot="actions" href="/cv">CV</a><img slot="media" alt="Portrait" src="a.png" /></mui-hero>',
      { imports: [Hero] },
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Ada' })).toBeInTheDocument();
    expect(screen.getByText('Engineer')).toBeInTheDocument();
    expect(screen.getByText('Builds things')).toBeInTheDocument();
    expect(screen.getByText('Remote').closest('.facts')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'CV' }).closest('.actions')).not.toBeNull();
    expect(screen.getByRole('img', { name: 'Portrait' }).closest('.media')).not.toBeNull();
  });

  it('uses the given heading level', async () => {
    await renderTemplate('<mui-hero heading="Ada" level="2" />', { imports: [Hero] });
    expect(screen.getByRole('heading', { level: 2, name: 'Ada' })).toBeInTheDocument();
  });
});
