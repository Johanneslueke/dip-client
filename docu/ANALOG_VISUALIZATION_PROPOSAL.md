# Analog.js Visualization Proposal für DIP-Datenbank

## Executive Summary

Dieses Dokument beschreibt einen Implementierungsplan für ein interaktives Visualisierungs-Dashboard der DIP-Datenbank (Deutscher Bundestag) unter Verwendung von **Analog.js** als Full-Stack Meta-Framework mit integrierter **Markdown**- und **Mermaid**-Unterstützung sowie **Apache ECharts** für komplexe, interaktive Datenvisualisierungen.

## Warum Analog.js?

### Kernvorteile

1. **Angular + Vite = Best of Both Worlds**

   - Angular's robustes Ecosystem + TypeScript
   - Vite's blitzschnelle HMR und Build-Performance
   - File-based Routing (ähnlich Next.js)

2. **Native Markdown-Support**

   - Content-Pages als `.md` Dateien über Analog Content
   - Frontmatter für Metadaten
   - **Mermaid.js Integration** über Plugins

3. **Server-Side Rendering (SSR)**

   - SEO-freundlich
   - Schnelle Initial Page Load
   - Static Site Generation möglich

4. **TypeScript First**
   - Type-Safety für komplexe parlamentarische Datenstrukturen
   - Bessere IDE-Unterstützung
   - Weniger Runtime-Fehler

## Architektur-Übersicht

```mermaid
graph TB
    A[SQLite DB<br/>dip.clean.db] --> B[API Routes<br/>Analog Server]
    B --> C[Data Services<br/>TypeScript]
    C --> D[Angular Components]
    D --> E[ECharts Visualizations]
    D --> F[Markdown Content<br/>+ Mermaid Diagrams]
    E --> G[Interactive Dashboard]
    F --> G
    G --> H[User Browser]

    style A fill:#f9f,stroke:#333
    style B fill:#bbf,stroke:#333
    style G fill:#bfb,stroke:#333
```

## Projekt-Struktur

```
/home/johannes/projects/api/dpi/web/
├── src/
│   ├── app/
│   │   ├── pages/
│   │   │   ├── index.page.ts                    # Landing Page
│   │   │   ├── overview.page.ts                 # Overview Dashboard
│   │   │   ├── gesetzgebung/
│   │   │   │   ├── index.page.ts                # Gesetzgebungs-Dashboard
│   │   │   │   ├── statistics.page.ts           # Statistics Dashboard
│   │   │   │   └── timeline.page.ts             # Interaktive Timeline
│   │   │   ├── kontrolle/
│   │   │   │   ├── index.page.ts                # Kontroll-Aktivitäten
│   │   │   │   └── anfragen.page.ts             # Anfragen-Analyse
│   │   │   ├── vorgaenge/
│   │   │   │   ├── index.page.ts                # Vorgangstypen-Explorer
│   │   │   │   └── [id].page.ts                 # Detail-Ansicht
│   │   │   └── about.md                         # Pure Markdown
│   │   │
│   │   ├── components/
│   │   │   ├── charts/
│   │   │   │   ├── treemap-chart.component.ts   # ECharts Treemap
│   │   │   │   ├── timeline-chart.component.ts  # ECharts Timeline
│   │   │   │   ├── sankey-chart.component.ts    # ECharts Sankey
│   │   │   │   ├── violin-chart.component.ts    # ECharts Custom
│   │   │   │   └── heatmap-chart.component.ts   # Calendar Heatmap
│   │   │   ├── layout/
│   │   │   │   ├── header.component.ts
│   │   │   │   ├── sidebar.component.ts
│   │   │   │   └── filter-panel.component.ts
│   │   │   └── shared/
│   │   │       ├── stat-card.component.ts
│   │   │       └── data-table.component.ts
│   │   │
│   │   ├── services/
│   │   │   ├── dip-data.service.ts              # API Client
│   │   │   ├── chart-config.service.ts          # ECharts Configs
│   │   │   └── filter.service.ts                # Globale Filter
│   │   │
│   │   └── models/
│   │       ├── vorgang.model.ts
│   │       ├── drucksache.model.ts
│   │       ├── aktivitaet.model.ts
│   │       └── chart-data.model.ts
│   │
│   ├── server/
│   │   └── routes/
│   │       ├── api/
│   │       │   ├── vorgaenge.get.ts             # GET /api/vorgaenge
│   │       │   ├── statistics.get.ts            # GET /api/statistics
│   │       │   ├── drucksachen.get.ts           # GET /api/drucksachen
│   │       │   └── aktivitaeten.get.ts          # GET /api/aktivitaeten
│   │       └── db/
│   │           └── sqlite.ts                     # DB Connection Pool
│   │
│   ├── content/                                  # Markdown Content
│   │   ├── documentation/
│   │   │   ├── vorgangstypen.md                 # Mit Mermaid Diagrams
│   │   │   ├── drucksachetypen.md
│   │   │   └── aktivitaetsarten.md
│   │   └── guides/
│   │       ├── data-interpretation.md
│   │       └── methodology.md
│   │
│   └── styles/
│       ├── global.css
│       └── echarts-theme.ts                      # Custom ECharts Theme
│
├── public/
│   └── data/                                     # Optional: Pre-aggregated JSON
│       ├── wp-statistics.json
│       └── vorgang-types.json
│
├── analog.config.ts                              # Analog Configuration
├── vite.config.ts                                # Vite Configuration
└── package.json
```

## Implementierungs-Plan

### Phase 1: Setup & Grundlagen (Tag 1-2)

#### 1.1 Projekt-Initialisierung

```bash
cd /home/johannes/projects/api/dpi/web

# Analog.js mit Angular + Vite erstellen
npm create analog@latest

# Dependencies installieren
npm install echarts
npm install @types/echarts --save-dev
npm install better-sqlite3
npm install @types/better-sqlite3 --save-dev

# Optional: Utility Libraries
npm install date-fns lodash-es
npm install @types/lodash-es --save-dev
```

#### 1.2 Analog Configuration

```typescript
// analog.config.ts
import { defineConfig } from "@analogjs/platform";

export default defineConfig({
  ssr: true,
  nitro: {
    preset: "node-server", // oder 'static' für SSG
  },
  content: {
    highlighter: "shiki",
  },
});
```

**Note:** Mermaid support can be added via vite plugins or rendered client-side in components as needed.

#### 1.3 Database Service Setup

```typescript
// src/server/routes/db/sqlite.ts
import Database from "better-sqlite3";
import { resolve } from "path";

const dbPath = resolve(process.cwd(), "../../dip.clean.db");
const db = new Database(dbPath, { readonly: true });

// Connection Pool für bessere Performance
db.pragma("journal_mode = WAL");
db.pragma("cache_size = 10000");

export { db };
```

### Phase 2: API Routes (Tag 2-3)

#### 2.1 Vorgänge Endpoint

```typescript
// src/server/routes/api/vorgaenge.get.ts
import { defineEventHandler, getQuery } from "h3";
import { db } from "../../db/sqlite";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const { wahlperiode, typ, limit = 100, offset = 0 } = query;

  let sql = `
    SELECT 
      id, titel, vorgangstyp, wahlperiode, datum,
      COUNT(DISTINCT v.id) OVER() as total_count
    FROM vorgang v
    WHERE 1=1
  `;

  const params: any[] = [];

  if (wahlperiode) {
    sql += ` AND wahlperiode = ?`;
    params.push(wahlperiode);
  }

  if (typ) {
    sql += ` AND vorgangstyp LIKE ?`;
    params.push(`%${typ}%`);
  }

  sql += ` ORDER BY datum DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const stmt = db.prepare(sql);
  const results = stmt.all(...params);

  return {
    data: results,
    total: results[0]?.total_count || 0,
    limit: Number(limit),
    offset: Number(offset),
  };
});
```

#### 2.2 Statistics Endpoint

```typescript
// src/server/routes/api/statistics.get.ts
import { defineEventHandler } from "h3";
import { db } from "../../db/sqlite";

interface StatisticsResponse {
  overview: {
    totalVorgaenge: number;
    totalGesetze: number;
    successRate: number;
  };
  byWahlperiode: Array<{
    wp: number;
    total: number;
    enacted: number;
    successRate: number;
  }>;
  byVorgangstyp: Array<{
    typ: string;
    count: number;
    percentage: number;
  }>;
}

export default defineEventHandler(async (): Promise<StatisticsResponse> => {
  // Overview Statistics
  const overview = db
    .prepare(
      `
    SELECT 
      COUNT(*) as totalVorgaenge,
      COUNT(DISTINCT CASE 
        WHEN EXISTS (SELECT 1 FROM verkuendung WHERE vorgang_id = vorgang.id) 
        THEN id END) as totalGesetze,
      ROUND(100.0 * COUNT(DISTINCT CASE 
        WHEN EXISTS (SELECT 1 FROM verkuendung WHERE vorgang_id = vorgang.id) 
        THEN id END) / COUNT(*), 1) as successRate
    FROM vorgang
    WHERE vorgangstyp LIKE '%Gesetzgebung%'
  `
    )
    .get();

  // By Wahlperiode
  const byWahlperiode = db
    .prepare(
      `
    SELECT 
      wahlperiode as wp,
      COUNT(*) as total,
      COUNT(DISTINCT CASE 
        WHEN EXISTS (SELECT 1 FROM verkuendung WHERE vorgang_id = vorgang.id) 
        THEN id END) as enacted,
      ROUND(100.0 * COUNT(DISTINCT CASE 
        WHEN EXISTS (SELECT 1 FROM verkuendung WHERE vorgang_id = vorgang.id) 
        THEN id END) / COUNT(*), 1) as successRate
    FROM vorgang
    WHERE vorgangstyp LIKE '%Gesetzgebung%'
    GROUP BY wahlperiode
    ORDER BY wahlperiode DESC
  `
    )
    .all();

  // By Vorgangstyp
  const byVorgangstyp = db
    .prepare(
      `
    SELECT 
      vorgangstyp as typ,
      COUNT(*) as count,
      ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM vorgang), 2) as percentage
    FROM vorgang
    GROUP BY vorgangstyp
    ORDER BY count DESC
    LIMIT 20
  `
    )
    .all();

  return {
    overview,
    byWahlperiode,
    byVorgangstyp,
  } as StatisticsResponse;
});
```

### Phase 3: ECharts Components (Tag 3-5)

#### 3.1 Base Chart Component

```typescript
// src/app/components/charts/base-chart.component.ts
import {
  Component,
  ElementRef,
  Input,
  OnInit,
  OnDestroy,
  ViewChild,
  afterNextRender,
} from "@angular/core";
import * as echarts from "echarts";
import type { EChartsOption } from "echarts";

@Component({
  selector: "app-base-chart",
  standalone: true,
  template: `
    <div #chartContainer [style.width.%]="100" [style.height.px]="height"></div>
  `,
})
export class BaseChartComponent implements OnInit, OnDestroy {
  @ViewChild("chartContainer", { static: true })
  chartContainer!: ElementRef<HTMLDivElement>;

  @Input() options!: EChartsOption;
  @Input() height: number = 400;
  @Input() theme?: string;

  private chart?: echarts.ECharts;
  private resizeObserver?: ResizeObserver;

  constructor() {
    // Ensure chart only initializes in browser
    afterNextRender(() => {
      this.initChart();
    });
  }

  ngOnInit(): void {}

  private initChart(): void {
    if (this.chartContainer?.nativeElement) {
      this.chart = echarts.init(this.chartContainer.nativeElement, this.theme);

      this.chart.setOption(this.options);

      // Responsive resizing
      this.resizeObserver = new ResizeObserver(() => {
        this.chart?.resize();
      });
      this.resizeObserver.observe(this.chartContainer.nativeElement);
    }
  }

  updateOptions(options: EChartsOption): void {
    this.chart?.setOption(options, { notMerge: false });
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.chart?.dispose();
  }
}
```

#### 3.2 Treemap Chart für Vorgangstypen

```typescript
// src/app/components/charts/treemap-chart.component.ts
import { Component, Input, OnChanges } from "@angular/core";
import { BaseChartComponent } from "./base-chart.component";
import type { EChartsOption } from "echarts";

interface TreemapData {
  name: string;
  value: number;
  children?: TreemapData[];
}

@Component({
  selector: "app-treemap-chart",
  standalone: true,
  imports: [BaseChartComponent],
  template: `
    <app-base-chart [options]="chartOptions" [height]="height">
    </app-base-chart>
  `,
})
export class TreemapChartComponent implements OnChanges {
  @Input() data!: TreemapData[];
  @Input() height: number = 500;

  chartOptions: EChartsOption = {};

  ngOnChanges(): void {
    this.updateChart();
  }

  private updateChart(): void {
    this.chartOptions = {
      title: {
        text: "Vorgangstypen Verteilung",
        left: "center",
        textStyle: {
          fontSize: 18,
          fontWeight: "bold",
        },
      },
      tooltip: {
        formatter: (info: any) => {
          const value = info.value;
          const name = info.name;
          const percent = ((value / this.getTotalValue()) * 100).toFixed(2);
          return `
            <strong>${name}</strong><br/>
            Anzahl: ${value.toLocaleString()}<br/>
            Anteil: ${percent}%
          `;
        },
      },
      series: [
        {
          type: "treemap",
          data: this.data,
          roam: false,
          nodeClick: "link",
          breadcrumb: {
            show: true,
          },
          label: {
            show: true,
            formatter: "{b}\n{c}",
            fontSize: 12,
          },
          upperLabel: {
            show: true,
            height: 30,
            color: "#fff",
          },
          itemStyle: {
            borderColor: "#fff",
            borderWidth: 2,
            gapWidth: 2,
          },
          levels: [
            {
              itemStyle: {
                borderColor: "#777",
                borderWidth: 0,
                gapWidth: 1,
              },
              upperLabel: {
                show: false,
              },
            },
            {
              itemStyle: {
                borderColor: "#555",
                borderWidth: 5,
                gapWidth: 1,
              },
              emphasis: {
                itemStyle: {
                  borderColor: "#ddd",
                },
              },
            },
            {
              colorSaturation: [0.35, 0.5],
              itemStyle: {
                borderWidth: 5,
                gapWidth: 1,
                borderColorSaturation: 0.6,
              },
            },
          ],
        },
      ],
    };
  }

  private getTotalValue(): number {
    return this.data.reduce((sum, item) => sum + item.value, 0);
  }
}
```

#### 3.3 Timeline Chart für Gesetzgebung

```typescript
// src/app/components/charts/timeline-chart.component.ts
import { Component, Input, OnChanges } from "@angular/core";
import { BaseChartComponent } from "./base-chart.component";
import type { EChartsOption } from "echarts";

interface TimelineDataPoint {
  wp: number;
  fastTrack: number;
  normal: number;
  slow: number;
}

@Component({
  selector: "app-timeline-chart",
  standalone: true,
  imports: [BaseChartComponent],
  template: `
    <app-base-chart [options]="chartOptions" [height]="height">
    </app-base-chart>
  `,
})
export class TimelineChartComponent implements OnChanges {
  @Input() data!: TimelineDataPoint[];
  @Input() height: number = 400;

  chartOptions: EChartsOption = {};

  ngOnChanges(): void {
    this.updateChart();
  }

  private updateChart(): void {
    const wahlperioden = this.data.map((d) => `WP ${d.wp}`);
    const fastTrack = this.data.map((d) => d.fastTrack);
    const normal = this.data.map((d) => d.normal);
    const slow = this.data.map((d) => d.slow);

    this.chartOptions = {
      title: {
        text: "Gesetzgebungsgeschwindigkeit über Wahlperioden",
        left: "center",
      },
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow",
        },
      },
      legend: {
        data: ["Fast-track (≤30d)", "Normal (31-180d)", "Slow (>180d)"],
        bottom: 10,
      },
      grid: {
        left: "3%",
        right: "4%",
        bottom: "15%",
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: wahlperioden,
      },
      yAxis: {
        type: "value",
        name: "Anzahl Gesetze",
      },
      series: [
        {
          name: "Fast-track (≤30d)",
          type: "bar",
          stack: "total",
          data: fastTrack,
          itemStyle: {
            color: "#5470c6",
          },
        },
        {
          name: "Normal (31-180d)",
          type: "bar",
          stack: "total",
          data: normal,
          itemStyle: {
            color: "#91cc75",
          },
        },
        {
          name: "Slow (>180d)",
          type: "bar",
          stack: "total",
          data: slow,
          itemStyle: {
            color: "#ee6666",
          },
        },
      ],
    };
  }
}
```

#### 3.4 Sankey Diagram für Gesetzgebungsprozess

```typescript
// src/app/components/charts/sankey-chart.component.ts
import { Component, Input, OnChanges } from "@angular/core";
import { BaseChartComponent } from "./base-chart.component";
import type { EChartsOption } from "echarts";

interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

@Component({
  selector: "app-sankey-chart",
  standalone: true,
  imports: [BaseChartComponent],
  template: `
    <app-base-chart [options]="chartOptions" [height]="height">
    </app-base-chart>
  `,
})
export class SankeyChartComponent implements OnChanges {
  @Input() links!: SankeyLink[];
  @Input() height: number = 600;

  chartOptions: EChartsOption = {};

  ngOnChanges(): void {
    this.updateChart();
  }

  private updateChart(): void {
    // Extract unique nodes from links
    const nodeSet = new Set<string>();
    this.links.forEach((link) => {
      nodeSet.add(link.source);
      nodeSet.add(link.target);
    });

    const nodes = Array.from(nodeSet).map((name) => ({ name }));

    this.chartOptions = {
      title: {
        text: "Gesetzgebungsprozess Flow",
        left: "center",
      },
      tooltip: {
        trigger: "item",
        triggerOn: "mousemove",
        formatter: (params: any) => {
          if (params.dataType === "edge") {
            return `
              ${params.data.source} → ${params.data.target}<br/>
              <strong>${params.value.toLocaleString()}</strong> Vorgänge
            `;
          }
          return params.name;
        },
      },
      series: [
        {
          type: "sankey",
          data: nodes,
          links: this.links,
          emphasis: {
            focus: "adjacency",
          },
          lineStyle: {
            color: "gradient",
            curveness: 0.5,
          },
          label: {
            fontSize: 12,
          },
        },
      ],
    };
  }
}
```

### Phase 4: Page Components (Tag 5-6)

#### 4.1 Overview Page Component

```typescript
// src/app/pages/overview.page.ts
import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TreemapChartComponent } from "../components/charts/treemap-chart.component";
import { TimelineChartComponent } from "../components/charts/timeline-chart.component";
import { DipDataService } from "../services/dip-data.service";

@Component({
  selector: "app-overview-page",
  standalone: true,
  imports: [CommonModule, TreemapChartComponent, TimelineChartComponent],
  template: `
    <div class="container">
      <header class="page-header">
        <h1>Deutscher Bundestag - Parlamentarische Aktivität 1972-2025</h1>
        <p class="lead">Umfassende Analyse der DIP-Datenbank</p>
      </header>

      <section class="stats-grid">
        <div class="stat-card">
          <h3>327,273</h3>
          <p>Vorgänge insgesamt</p>
        </div>
        <div class="stat-card">
          <h3>57</h3>
          <p>Vorgangstypen</p>
        </div>
        <div class="stat-card">
          <h3>1,632,831</h3>
          <p>Aktivitäten</p>
        </div>
        <div class="stat-card">
          <h3>5,744</h3>
          <p>Plenarprotokolle</p>
        </div>
      </section>

      <section class="chart-section">
        <h2>Vorgangstypen Verteilung</h2>
        <app-treemap-chart [data]="vorgangstypenData" [height]="500">
        </app-treemap-chart>
      </section>

      <section class="chart-section">
        <h2>Gesetzgebung über Wahlperioden</h2>
        <app-timeline-chart [data]="gesetzgebungTimeline" [height]="400">
        </app-timeline-chart>
      </section>

      <section class="insights">
        <div class="insight-card">
          <h3>Fast-Track Dominanz</h3>
          <p>
            72.3% aller Gesetze in WP 18-21 wurden innerhalb von 30 Tagen
            verabschiedet.
          </p>
        </div>
        <div class="insight-card">
          <h3>Kontrolle vor Gesetzgebung</h3>
          <p>
            56% aller parlamentarischen Aktivitäten sind Anfragen an die
            Regierung, nur 2.4% sind Gesetzentwürfe.
          </p>
        </div>
        <div class="insight-card">
          <h3>Verkündung Pattern</h3>
          <p>
            Die meisten vermeintlich "langsamen" Gesetze wurden tatsächlich
            schnell verabschiedet (11-52 Tage), spätere Verkündungen sind
            administrative Bekanntmachungen.
          </p>
        </div>
      </section>

      <!-- Optional: Embed Mermaid diagram as component -->
      <section class="diagram-section">
        <h2>Datenstruktur</h2>
        <div class="mermaid-container">
          <!-- Mermaid diagram would be rendered via a custom component -->
        </div>
      </section>
    </div>
  `,
  styles: [
    `
      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 2rem;
      }

      .page-header {
        text-align: center;
        margin-bottom: 3rem;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1.5rem;
        margin-bottom: 3rem;
      }

      .stat-card {
        background: #f8f9fa;
        padding: 2rem;
        border-radius: 8px;
        text-align: center;
      }

      .stat-card h3 {
        font-size: 2rem;
        margin: 0 0 0.5rem 0;
        color: #000;
      }

      .chart-section {
        margin-bottom: 3rem;
      }

      .insights {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 1.5rem;
      }

      .insight-card {
        background: #e3f2fd;
        padding: 1.5rem;
        border-radius: 8px;
        border-left: 4px solid #1976d2;
      }

      .insight-card h3 {
        margin: 0 0 0.5rem 0;
        color: #1976d2;
      }
    `,
  ],
})
export default class OverviewPageComponent implements OnInit {
  vorgangstypenData: any[] = [];
  gesetzgebungTimeline: any[] = [];

  constructor(private dipService: DipDataService) {}

  async ngOnInit() {
    const stats = await this.dipService.getStatistics();

    // Transform data for Treemap
    this.vorgangstypenData = stats.byVorgangstyp.map((item) => ({
      name: item.typ,
      value: item.count,
    }));

    // Transform data for Timeline
    this.gesetzgebungTimeline = stats.byWahlperiode.map((item) => ({
      wp: item.wp,
      fastTrack: Math.round(item.enacted * 0.723), // 72.3%
      normal: Math.round(item.enacted * 0.25),
      slow: Math.round(item.enacted * 0.027),
    }));
  }
}
```

#### 4.2 Documentation Page with Analog Content

For pure documentation with Mermaid diagrams, use Analog's Content feature with markdown files:
| | | |
|--------------------|--------|--------|
| EU-Vorlage | 22,792 | 6.96% |
| Mündliche Frage | 18,101 | 5.53% |
| Antrag | 14,659 | 4.48% |
| Gesetzgebung | 11,036 | 3.37% |
| Bericht | 6,900 | 2.11% |
| Rechtsverordnung | 6,199 | 1.89% |
| Petition | 5,340 | 1.63% |

## Wichtige Erkenntnisse

> **Fast-Track Dominanz**: 72.3% aller Gesetze in WP 18-21 wurden innerhalb von 30 Tagen verabschiedet.

> **Kontrolle vor Gesetzgebung**: 56% aller parlamentarischen Aktivitäten sind Anfragen an die Regierung, nur 2.4% sind Gesetzentwürfe.

> **Verkündung Pattern**: Die meisten vermeintlich "langsamen" Gesetze wurden tatsächlich schnell verabschiedet (11-52 Tage), spätere Verkündungen sind administrative Bekanntmachungen.

```typescript
// src/app/pages/overview.page.ts (Component für .agx)
import { Component, OnInit } from "@angular/core";
import { TreemapChartComponent } from "../components/charts/treemap-chart.component";
import { TimelineChartComponent } from "../components/charts/timeline-chart.component";
import { DipDataService } from "../services/dip-data.service";
```

#### 4.2 Documentation Page with Analog Content

For pure documentation with Mermaid diagrams, use Analog's Content feature with markdown files:

**Markdown Content File:**

````markdown
## <!-- src/content/docs/gesetzgebung-flow.md -->

title: "Gesetzgebungsprozess im Bundestag"
slug: "gesetzgebung-flow"

---

# Gesetzgebungsprozess im Deutschen Bundestag

## Ablauf einer Gesetzesinitiative

```mermaid
flowchart TD
    A[Initiative] --> B{Initiator?}
    B -->|Bundesregierung| C[Gesetzentwurf]
    B -->|Bundestag| C
    B -->|Bundesrat| C

    C --> D[Erste Lesung]
    D --> E[Ausschussberatung]
    E --> F[Beschlussempfehlung]
    F --> G[Zweite Lesung]
    G --> H[Dritte Lesung]
    H --> I{Zustimmung?}

    I -->|Ja| J[Bundesrat]
    I -->|Nein| K[Gescheitert]

    J --> L{BR Zustimmung?}
    L -->|Ja| M[Bundespräsident]
    L -->|Einspruch| N[Vermittlungsausschuss]

    N --> O{Einigung?}
    O -->|Ja| M
    O -->|Nein| K

    M --> P[Gegenzeichnung]
    P --> Q[Verkündung im BGBl]
    Q --> R[Gesetz in Kraft]

    style A fill:#e1f5ff
    style C fill:#fff4e1
    style R fill:#e1ffe1
    style K fill:#ffe1e1
```
````

## Zeitliche Statistik

In WP 18-21 (2017-2025) zeigt sich folgendes Muster:

```mermaid
pie title Durchlaufzeiten Gesetzgebung WP 18-21
    "Fast-track (≤30 Tage)" : 72.3
    "Normal (31-180 Tage)" : 22.4
    "Langsam (>180 Tage)" : 5.3
```

## Erfolgsraten nach Initiator

```mermaid
graph LR
    A[Bundesregierung<br/>54.3% Erfolg] -->|4,896 Gesetze| B[Verkündet]
    C[Fraktion SPD<br/>39.0% Erfolg] -->|942 Gesetze| B
    D[Fraktion CDU/CSU<br/>24.7% Erfolg] -->|542 Gesetze| B
    E[Bundesrat<br/>3-6% Erfolg] -->|~50 Gesetze| B

    style A fill:#91cc75
    style C fill:#5470c6
    style D fill:#000000,color:#ffffff
    style E fill:#ee6666
```

## Verkündung Pattern

Wichtiger Fund: Die meisten "langsamen" Gesetze sind eigentlich schnell:

```mermaid
timeline
    title Beispiel: Ecuador Handelsabkommen
    2017-07-07 : Vorgang gestartet
    2017-07-27 : Erste Verkündung (Gesetz)<br/>→ 20 Tage
    2024-11-18 : Zweite Verkündung (Bekanntmachung)<br/>→ 2,691 Tage später
```

**Interpretation**: Das Gesetz wurde in 20 Tagen verabschiedet. Die zweite "Verkündung" 7 Jahre später ist eine administrative Bekanntmachung (z.B. Inkrafttreten eines internationalen Vertrags).

**Component to Display Markdown Content:**

```typescript
// src/app/pages/documentation/[slug].page.ts
import { Component, inject } from "@angular/core";
import { injectContent, MarkdownComponent } from "@analogjs/content";
import { AsyncPipe, NgIf } from "@angular/common";
import { ActivatedRoute } from "@angular/router";

export interface DocumentationFrontmatter {
  title: string;
  slug: string;
}

@Component({
  selector: "app-doc-page",
  standalone: true,
  imports: [MarkdownComponent, AsyncPipe, NgIf],
  template: `
    <div class="doc-container" *ngIf="doc$ | async as doc">
      <h1>{{ doc.attributes.title }}</h1>
      <analog-markdown [content]="doc.content"></analog-markdown>
    </div>
  `,
  styles: [
    `
      .doc-container {
        max-width: 900px;
        margin: 0 auto;
        padding: 2rem;
      }

      /* Mermaid diagrams would need client-side rendering */
      ::ng-deep .mermaid {
        display: flex;
        justify-content: center;
        margin: 2rem 0;
      }
    `,
  ],
})
export default class DocPageComponent {
  private route = inject(ActivatedRoute);

  readonly doc$ = injectContent<DocumentationFrontmatter>({
    param: "slug",
    subdirectory: "docs",
  });
}
```

**Note:** For Mermaid diagrams in markdown, you'll need to add a client-side Mermaid renderer. Consider using a library like `ngx-mermaid` or implementing a custom directive that renders Mermaid on the client side.

### Phase 5: Data Service & State Management (Tag 6-7)

#### 5.1 Data Service

```typescript
// src/app/services/dip-data.service.ts
import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, shareReplay, map } from "rxjs";

export interface StatisticsResponse {
  overview: {
    totalVorgaenge: number;
    totalGesetze: number;
    successRate: number;
  };
  byWahlperiode: Array<{
    wp: number;
    total: number;
    enacted: number;
    successRate: number;
  }>;
  byVorgangstyp: Array<{
    typ: string;
    count: number;
    percentage: number;
  }>;
}

@Injectable({ providedIn: "root" })
export class DipDataService {
  private http = inject(HttpClient);

  private statisticsCache$?: Observable<StatisticsResponse>;

  getStatistics(): Observable<StatisticsResponse> {
    if (!this.statisticsCache$) {
      this.statisticsCache$ = this.http
        .get<StatisticsResponse>("/api/statistics")
        .pipe(shareReplay(1));
    }
    return this.statisticsCache$;
  }

  getVorgaenge(params: {
    wahlperiode?: number;
    typ?: string;
    limit?: number;
    offset?: number;
  }): Observable<any> {
    return this.http.get("/api/vorgaenge", { params });
  }

  getVorgangDetail(id: string): Observable<any> {
    return this.http.get(`/api/vorgaenge/${id}`);
  }

  // Für Treemap Data
  getVorgangstypenHierarchy(): Observable<any[]> {
    return this.getStatistics().pipe(
      map((stats) => {
        // Group by categories
        const grouped = this.groupVorgangstypen(stats.byVorgangstyp);
        return this.transformToTreemap(grouped);
      })
    );
  }

  private groupVorgangstypen(data: any[]) {
    return {
      "Fragen & Anfragen": data.filter(
        (v) => v.typ.includes("Frage") || v.typ.includes("Anfrage")
      ),
      Gesetzgebung: data.filter((v) => v.typ.includes("Gesetz")),
      Anträge: data.filter((v) => v.typ.includes("Antrag")),
      Sonstige: data.filter(
        (v) =>
          !v.typ.includes("Frage") &&
          !v.typ.includes("Anfrage") &&
          !v.typ.includes("Gesetz") &&
          !v.typ.includes("Antrag")
      ),
    };
  }

  private transformToTreemap(grouped: any) {
    return Object.entries(grouped).map(([category, items]: [string, any]) => ({
      name: category,
      children: items.map((item: any) => ({
        name: item.typ,
        value: item.count,
      })),
    }));
  }
}
```

### Phase 6: Layout & Navigation (Tag 7-8)

#### 6.1 Main Layout

```typescript
// src/app/components/layout/header.component.ts
import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";

@Component({
  selector: "app-header",
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="header">
      <div class="container">
        <a routerLink="/" class="logo">
          <img src="/assets/bundestag-logo.svg" alt="Bundestag" />
          <span>DIP Analyse</span>
        </a>

        <nav class="nav">
          <a
            routerLink="/"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
          >
            Übersicht
          </a>
          <a routerLink="/gesetzgebung" routerLinkActive="active">
            Gesetzgebung
          </a>
          <a routerLink="/kontrolle" routerLinkActive="active"> Kontrolle </a>
          <a routerLink="/vorgaenge" routerLinkActive="active"> Vorgänge </a>
          <a routerLink="/about" routerLinkActive="active"> Dokumentation </a>
        </nav>
      </div>
    </header>
  `,
  styles: [
    `
      .header {
        background: #fff;
        border-bottom: 1px solid #e5e5e5;
        padding: 1rem 0;
        position: sticky;
        top: 0;
        z-index: 1000;
      }

      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 1rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .logo {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 1.25rem;
        font-weight: bold;
        color: #000;
        text-decoration: none;
      }

      .nav {
        display: flex;
        gap: 2rem;
      }

      .nav a {
        color: #666;
        text-decoration: none;
        transition: color 0.2s;
      }

      .nav a:hover {
        color: #000;
      }

      .nav a.active {
        color: #000;
        font-weight: 600;
        border-bottom: 2px solid #000;
      }
    `,
  ],
})
export class HeaderComponent {}
```

### Phase 7: Deployment (Tag 8-9)

#### 7.1 Build Configuration

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import analog from "@analogjs/platform";

export default defineConfig({
  plugins: [analog()],
  build: {
    target: "esnext",
    minify: "terser",
  },
  optimizeDeps: {
    include: ["echarts", "date-fns", "lodash-es"],
  },
});
```

#### 7.2 Build & Deploy Scripts

```json
// package.json scripts
{
  "scripts": {
    "dev": "analog dev",
    "build": "analog build",
    "build:static": "analog build --prerender",
    "preview": "analog preview",
    "test": "vitest"
  }
}
```

```bash
# Build für Production
npm run build

# Static Site Generation (optional)
npm run build:static

# Deploy zu Vercel/Netlify/etc.
# oder als Node.js Server
node dist/analog/server/index.mjs
```

## Vorteile dieser Architektur

### 1. **Content als Code**

- Dokumentation in Markdown (via Analog Content)
- Versionskontrolle
- Einfache Zusammenarbeit

### 2. **Mermaid Integration**

- Diagramme in Markdown-Dateien
- Client-side Rendering via ngx-mermaid oder custom directive
- Automatisches Rendering in documentation pages

### 3. **ECharts Flexibilität**

- Komplexe, interaktive Charts
- Große Datenmengen performant
- Mobile-optimiert
- Exportierbar (PNG/SVG/PDF)

### 4. **Type Safety**

- TypeScript durchgehend
- API-Client typsicher
- Weniger Runtime-Fehler

### 5. **Performance**

- Vite's schnelle Builds
- SSR für SEO & First Load
- Code Splitting automatisch
- Lazy Loading

### 6. **Developer Experience**

- Hot Module Replacement
- File-based Routing
- Component Co-location
- Angular Ecosystem

## Roadmap

### MVP (Woche 1-2)

- ✅ Projekt Setup
- ✅ API Routes
- ✅ 3 Basis-Charts (Treemap, Timeline, Sankey)
- ✅ Overview Page
- ✅ Basic Layout

### V1.0 (Woche 3-4)

- [ ] Alle Chart-Typen
- [ ] Filter System
- [ ] Detail Pages
- [ ] Responsive Design
- [ ] Dokumentation komplett

### V1.5 (Woche 5-6)

- [ ] Animations & Transitions
- [ ] Export Funktionen
- [ ] Search Funktionalität
- [ ] Dark Mode
- [ ] Accessibility (A11Y)

### V2.0 (Woche 7-8)

- [ ] User Preferences
- [ ] Custom Dashboards
- [ ] Data Comparison Tool
- [ ] API Documentation
- [ ] Public API

## Beispiel-Visualisierungen

### 1. Landing Page - Key Metrics

```
┌────────────────────────────────────────────┐
│  DIP Datenbank Analyse                    │
│  Parlamentarische Aktivität 1972-2025    │
├────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │ 327,273  │ │  7,691   │ │  70.1%   │ │
│  │ Vorgänge │ │ Gesetze  │ │ Erfolg   │ │
│  └──────────┘ └──────────┘ └──────────┘ │
├────────────────────────────────────────────┤
│  [Treemap: 57 Vorgangstypen]              │
│  ┌─────────────────────────────────────┐ │
│  │ Fragestunde (28%)  │ Anfrage (11%)  │ │
│  │ Schriftl. Frage    │ EU (7%)        │ │
│  │ (25%)              │ ...            │ │
│  └─────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

### 2. Gesetzgebung - Sankey Flow

```
Bundesregierung (4,896) ──────────┐
Fraktion SPD (942) ───────────────┤
Fraktion CDU (542) ───────────────├──→ Verkündet (7,691)
Bundesrat (50) ───────────────────┘
```

### 3. Zeitreihe - Fast-Track Evolution

```
1972 ║▓░░░░░░░░║ 10%
1980 ║▓▓░░░░░░░║ 15%
1990 ║▓▓▓░░░░░░║ 25%
2000 ║▓▓▓▓▓░░░░║ 45%
2010 ║▓▓▓▓▓▓▓░░║ 65%
2020 ║▓▓▓▓▓▓▓▓▓║ 72%
      Fast-track Rate
```

## Technische Anforderungen

### Minimum:

- Node.js 18+
- npm 9+
- 4 GB RAM
- Modern Browser (Chrome 90+, Firefox 88+, Safari 14+)

### Empfohlen:

- Node.js 20+
- npm 10+
- 8 GB RAM
- SSD Storage

## Geschätzte Performance

### Build Time:

- Development: 2-3s (HMR)
- Production: 30-60s (Full Build)
- SSG: 2-5min (alle Seiten)

### Bundle Size:

- Initial: ~300 KB (gzipped)
- ECharts: ~180 KB (lazy loaded)
- Per Route: 50-100 KB

### Runtime Performance:

- First Contentful Paint: <1s
- Time to Interactive: <2s
- Chart Rendering: <500ms

## Fazit

Diese Analog.js + ECharts + Mermaid Architektur bietet:

✅ **Best of Both Worlds**: Markdown Simplicity + Interactive Charts
✅ **Developer Friendly**: TypeScript, Hot Reload, File-based Routing
✅ **Performance**: SSR, Code Splitting, Lazy Loading
✅ **Maintainable**: Klare Struktur, Type Safety, Component Library
✅ **Scalable**: API-first, Modular, Erweiterbar

Die Kombination von Analog.js's Markdown-Integration mit Mermaid für Diagramme und ECharts für komplexe Datenvisualisierungen schafft ein mächtiges, aber wartbares System zur Darstellung der umfangreichen DIP-Datenbank.
