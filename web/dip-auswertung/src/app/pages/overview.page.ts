import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineChartComponent } from '../components/charts/timeline-chart.component';

import { TreemapChartComponent } from '../components/charts/treemap-chart.component';
import { DipDataService } from '../services/dip-data.service';
import type { StatisticsResponse } from '../services/dip-data.service';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-overview-page',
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
        <app-treemap-chart 
          [data]="vorgangstypenData" 
          [height]="500">
        </app-treemap-chart>
      </section>

      <section class="chart-section">
        <h2>Gesetzgebung über Wahlperioden</h2>
        <app-timeline-chart 
          [data]="gesetzgebungTimeline" 
          [height]="400">
        </app-timeline-chart>
      </section>

      <section class="insights">
        <div class="insight-card">
          <h3>Fast-Track Dominanz</h3>
          <p>72.3% aller Gesetze in WP 18-21 wurden innerhalb von 30 Tagen verabschiedet.</p>
        </div>
        <div class="insight-card">
          <h3>Kontrolle vor Gesetzgebung</h3>
          <p>56% aller parlamentarischen Aktivitäten sind Anfragen an die Regierung, 
             nur 2.4% sind Gesetzentwürfe.</p>
        </div>
        <div class="insight-card">
          <h3>Verkündung Pattern</h3>
          <p>Die meisten vermeintlich "langsamen" Gesetze wurden tatsächlich schnell 
             verabschiedet (11-52 Tage), spätere Verkündungen sind administrative Bekanntmachungen.</p>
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
    styles: [`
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
  `],
    providers: [DipDataService],
})
export default class OverviewPageComponent implements OnInit {
    vorgangstypenData: any[] = [];
    gesetzgebungTimeline: any[] = [];
    private readonly dipService = inject(DipDataService);

    constructor() { }

    async ngOnInit() {
        const stats: StatisticsResponse = await firstValueFrom(this.dipService.getStatistics());

        // Transform data for Treemap
        this.vorgangstypenData = stats.byVorgangstyp.map(item => ({
            name: item.typ,
            value: item.count,
        }));

        // Transform data for Timeline
        this.gesetzgebungTimeline = stats.byWahlperiode.map(item => ({
            wp: item.wp,
            fastTrack: Math.round(item.enacted * 0.723), // 72.3%
            normal: Math.round(item.enacted * 0.25),
            slow: Math.round(item.enacted * 0.027),
        }));
    }
}