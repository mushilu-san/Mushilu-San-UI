---
'@mushilu-san/ui': patch
---

`data-display`: apps that never use `mui-chart` no longer need `chart.js` installed (a missing optional peer is now a run-time message, not a build error). `mui-app-shell`: wide content no longer widens the whole page.
