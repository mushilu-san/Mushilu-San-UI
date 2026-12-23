import { screen, within } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  it('renders a contentinfo landmark holding every slot', async () => {
    await renderTemplate(
      `<mui-site-footer>
        <p slot="about">About</p>
        <nav slot="links" aria-label="Sections"><a href="/a">Blog</a></nav>
        <a slot="legal" href="/p">Privacy</a>
        <span slot="copyright">2026</span>
      </mui-site-footer>`,
      { imports: [SiteFooter] },
    );
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByText('About')).toBeInTheDocument();
    expect(footer.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument();
    expect(footer.getByRole('link', { name: 'Privacy' })).toBeInTheDocument();
    expect(footer.getByText('2026')).toBeInTheDocument();
  });
});

describe('SiteFooter contact band', () => {
  it('projects the contact text and actions', async () => {
    await renderTemplate(
      '<mui-site-footer><h2 slot="contact">Say hello</h2><a slot="actions" href="/x">Mail</a></mui-site-footer>',
      { imports: [SiteFooter] },
    );
    expect(document.querySelector('.band .intro h2')).toHaveTextContent('Say hello');
    expect(document.querySelector('.band .actions a')).toHaveTextContent('Mail');
  });
});
