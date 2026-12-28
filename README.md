# @mushilu-san/ui

A **mobile-first, token-themed Angular component library** — built with Angular 22,
fully **zoneless**, with zero runtime dependencies beyond Angular itself. Components are
shipped across eight tree-shakable entry points and every one meets a strict accessibility
contract (WCAG AA, full keyboard support, 44px touch targets, reduced-motion).

- **Package:** `@mushilu-san/ui` · **Selector prefix:** `mui-` (or `[muiX]` attribute form)
- **Angular:** 22.x · **Node:** 22.x (`.nvmrc`) · **Tests:** Vitest (zoneless) · **Docs:** [docs site](projects/docs)

## Installation

```bash
npm install @mushilu-san/ui
```

Add the design tokens and reset once (e.g. in your global stylesheet):

```css
@import '@mushilu-san/ui/styles/reset.css';
@import '@mushilu-san/ui/styles/tokens.css';
```

## Usage

Provide the library config once at bootstrap:

```ts
import { provideMushiluUi } from '@mushilu-san/ui';

bootstrapApplication(App, {
  providers: [provideMushiluUi()],
});
```

To translate built-in text once for the whole app, pass default labels (English stays the default;
a component's own `labels` input still wins):

```ts
provideMushiluUi({
  labels: { table: { searchPlaceholder: 'חיפוש…', previous: 'הקודם', next: 'הבא' } },
});
```

Then import components from their group entry point and use them standalone:

```ts
import { Button } from '@mushilu-san/ui/primitives';

@Component({
  imports: [Button],
  template: `<button muiButton variant="primary">Save</button>`,
})
export class SaveAction {}
```

## Entry points

Each group is an independent, tree-shakable bundle with its own size budget.

| Import                         | Components                                                                                                                                                                                                                              |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@mushilu-san/ui/primitives`   | Avatar, Badge, Button, Chip, Code block, Copy button, Divider, Icon, Kbd, Meta line, Spinner                                                                                                                                            |
| `@mushilu-san/ui/forms`        | Calendar, Checkbox, Color picker, Date picker, Date range picker, File upload, Form field, Input, Input OTP, Input group, Label, Multi select, Number input, Radio, Rating, Select, Slider, Textarea, Time picker, Toggle, Toggle group |
| `@mushilu-san/ui/layout`       | App shell, Aspect ratio, Container, Grid, Hero, Page header, Resizable, Scroll area, Sidebar, Spacer, Stack                                                                                                                             |
| `@mushilu-san/ui/navigation`   | Breadcrumb, Menubar, Nav link, Navigation menu, Pager, Pagination, Site footer, Site header, Skip link, Table of contents, Tabs                                                                                                         |
| `@mushilu-san/ui/feedback`     | Alert, Alert dialog, Dialog, Progress, Sheet, Skeleton, Toast                                                                                                                                                                           |
| `@mushilu-san/ui/data-display` | Accordion, Card, Carousel, Chart, Description list, Empty state, Entry card, Heading, Image zoom, List, Stat, Status grid, Stepper, Table, Timeline, Tooltip, Tree, Tree select, Typography                                             |
| `@mushilu-san/ui/mobile`       | Bottom sheet, Floating action button, Mobile navigation, Swipe action                                                                                                                                                                   |
| `@mushilu-san/ui/overlays`     | Combobox, Command, Context menu, Dropdown menu, Hover card, Popover                                                                                                                                                                     |

## Development

Node 22 is required; every command must run under it. The `./dev.sh` helper activates the
correct Node version automatically.

```bash
./dev.sh build          # build the library (all entry points)
./dev.sh test           # run all tests with coverage
./dev.sh stories        # component stories on :6006 (dark, RTL and args controls)
./dev.sh stories:build
./dev.sh changeset      # add a changeset before a release PR
```

Before pushing, run `./scripts/ci-verify.sh` — it mirrors CI exactly
(`npm ci` → lint → format → test → build → size → story host).

> **Dependency discipline:** any change to `package.json` must regenerate
> `package-lock.json` in the same commit, under the Node from `.nvmrc`. See
> [CLAUDE.md](CLAUDE.md) for the full rules.

## The Studio — agent/skill team

This repo ships its own project-local **"virtual engineering team"**: 15 specialist
Claude Code skills (mirrored as Cursor rules) plus blocking safety hooks, all generated
from a single source of truth and individually QA-graded. It automates the
component pipeline — **Frame → Spec → Build → (Style ‖ A11y ‖ Review) → Test → QA → Size →
Ship** — and enforces the lockfile/Node/CI rules that this project's CI depends on.

See **[team/README.md](team/README.md)** for the full roster, hooks, and how it's wired.

## Releasing

Versioning and publishing use [Changesets](https://github.com/changesets/changesets):
add a changeset on your PR, merge it, and the Changesets bot opens a "Version Packages" PR
that publishes to npm on merge. See the publishing checklist in [CLAUDE.md](CLAUDE.md).

## Contributing

Enable the secret-blocking pre-commit hook once per clone:

```bash
git config core.hooksPath .githooks
```
