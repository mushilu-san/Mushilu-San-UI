import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { AppShell } from '@mushilu-san/ui/layout';

@Component({
  selector: 'docs-app-shell-basic-demo',
  imports: [AppShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    'mui-app-shell { min-height: 20rem; display: block; border: 1px solid var(--mui-color-border); }',
  ],
  template: `<mui-app-shell [navItems]="items" [(current)]="page" heading="Dashboard">
    <strong muiShellBrand>Acme</strong>
    <button muiShellActions type="button">Sign out</button>
    <p>Current page: {{ page() }}</p>
  </mui-app-shell>`,
})
export class AppShellBasicDemo {
  protected readonly items = [
    { key: 'home', label: 'Home' },
    { key: 'people', label: 'People' },
    { key: 'reports', label: 'Reports' },
  ];
  protected readonly page = signal('home');
}
