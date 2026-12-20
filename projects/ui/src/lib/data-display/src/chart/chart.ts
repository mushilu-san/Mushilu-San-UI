import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  input,
  viewChild,
} from '@angular/core';
import type { Chart as ChartJs, ChartData, ChartOptions, ChartType } from 'chart.js';

type PortableChartOptions = Record<string, unknown>;

// #877: chart.js is loaded on first use, so importing `data-display` never pulls it into a bundle.
let chartJsLoad: Promise<typeof ChartJs> | undefined;
function loadChartJs(): Promise<typeof ChartJs> {
  // The .catch must sit directly on import(): it makes bundlers treat a missing optional peer as a run-time error instead of
  // failing the whole build, so apps that never use <mui-chart> need not install chart.js.
  chartJsLoad ??= import('chart.js')
    .catch((cause: unknown) => {
      chartJsLoad = undefined; // allow a retry once the peer is installed
      const reason = cause instanceof Error ? cause.message : String(cause);
      throw new Error(
        `mui-chart could not load "chart.js" (${reason}). It is an optional peer dependency: npm install chart.js`,
        { cause },
      );
    })
    .then((m) => {
      m.Chart.register(...m.registerables);
      return m.Chart;
    });
  return chartJsLoad;
}

let chartUid = 0;

/** H-A-ba01d2: read when a chart is built (not once at module load), so the OS setting is honoured. */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Rows of the screen-reader data table are capped so big datasets do not flood the DOM. */
const TABLE_MAX_ROWS = 100;

function cellText(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') {
    const p = v as { x?: unknown; y?: unknown };
    return p.y !== undefined ? `${String(p.x ?? '')}, ${String(p.y)}` : JSON.stringify(v);
  }
  return String(v);
}

@Component({
  selector: 'mui-chart',
  standalone: true,
  templateUrl: './chart.html',
  styleUrl: './chart.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    '[attr.part]': '"root"',
    role: 'figure',
  },
})
export class Chart implements AfterViewInit, OnDestroy {
  /** Chart kind: `bar`, `line`, `pie`, `doughnut`, and other Chart.js types. Default `bar`. */
  type = input<ChartType>('bar');
  /** Data set in the Chart.js format: `labels` and `datasets`. */
  data = input.required<ChartData>();
  /** Chart.js options passed through to the chart. */
  options = input<PortableChartOptions>({});
  /** Accessible name of the figure, describing what is shown. Default `Chart`. */
  label = input<string>('Chart');
  /** Render a visually hidden table of the plotted values for screen readers. Default `true`. */
  dataTable = input(true, { transform: booleanAttribute });

  /** H-A-ba01d2: text alternative of the canvas — one row per label, one column per dataset. */
  protected readonly table = computed(() => {
    const { labels = [], datasets = [] } = this.data() as {
      labels?: unknown[];
      datasets?: { label?: string; data?: unknown[] }[];
    };
    const rowCount = Math.max(labels.length, ...datasets.map((d) => d.data?.length ?? 0), 0);
    const shown = Math.min(rowCount, TABLE_MAX_ROWS);
    return {
      headers: datasets.map((d, i) => d.label ?? `Series ${i + 1}`),
      rows: Array.from({ length: shown }, (_, r) => ({
        label: cellText(labels[r] ?? r + 1),
        cells: datasets.map((d) => cellText(d.data?.[r])),
      })),
      truncated: rowCount > shown,
    };
  });

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvasRef');
  private chartCtor?: typeof ChartJs;
  private chartInstance?: ChartJs;
  private destroyed = false;
  protected readonly canvasId = `mui-chart-canvas-${chartUid++}`;

  constructor() {
    effect(() => {
      const type = this.type();
      const data = this.data();
      const opts = this.options();
      const ctor = this.chartCtor;
      if (!ctor || !this.chartInstance) return;

      const config = this.chartInstance.config as { type: ChartType };
      if (config.type !== type) {
        this.chartInstance.destroy();
        this.chartInstance = new ctor(this.canvasRef().nativeElement, {
          type,
          data,
          options: this.buildOptions(opts),
        });
      } else {
        this.chartInstance.data = data;
        // Replace (not merge) so options removed by the consumer stop applying.
        this.chartInstance.options = this.buildOptions(opts);
        this.chartInstance.update();
      }
    });
  }

  /** Consumer options on top of the reduced-motion defaults. */
  private buildOptions(opts: PortableChartOptions): ChartOptions {
    const baseOptions: ChartOptions = prefersReducedMotion()
      ? { animation: false, animations: {} }
      : {};
    return { ...baseOptions, ...opts } as ChartOptions;
  }

  async ngAfterViewInit(): Promise<void> {
    let ctor: typeof ChartJs;
    try {
      ctor = await loadChartJs();
    } catch (e) {
      console.error(e); // missing optional peer: report it, leave the rest of the app running
      return;
    }
    if (this.destroyed) return;
    this.chartCtor = ctor;

    // Read the inputs now: they may have changed while chart.js was loading.
    this.chartInstance = new ctor(this.canvasRef().nativeElement, {
      type: this.type(),
      data: this.data(),
      options: this.buildOptions(this.options()),
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.chartInstance?.destroy();
  }
}
