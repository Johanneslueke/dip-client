import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreemapChartComponent } from '../components/charts/treemap-chart.component';
import { TimelineChartComponent } from '../components/charts/timeline-chart.component';
import { DipDataService, OverviewStats, InsightsResponse } from '../services/dip-data.service';
import { forkJoin } from 'rxjs';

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
          <h3>{{ overviewStats?.totalVorgaenge | number }}</h3>
          <p>Vorgänge insgesamt</p>
        </div>
        <div class="stat-card">
          <h3>{{ overviewStats?.totalVorgangstypen | number }}</h3>
          <p>Vorgangstypen</p>
        </div>
        <div class="stat-card">
          <h3>{{ overviewStats?.totalAktivitaeten | number }}</h3>
          <p>Aktivitäten</p>
        </div>
        <div class="stat-card">
          <h3>{{ overviewStats?.totalPlenarprotokolle | number }}</h3>
          <p>Plenarprotokolle</p>
        </div>
      </section>

      @if (vorgangstypenData.length > 0) {
        <section class="chart-section" >
          <h2>Vorgangstypen Verteilung</h2>
          <app-treemap-chart 
            [data]="vorgangstypenData" 
            [height]="500">
          </app-treemap-chart>
        </section>
      }
      

      @if (gesetzgebungTimeline.length > 0) {
        <section class="chart-section" >
        <h2>Gesetzgebung über Wahlperioden</h2>
        <app-timeline-chart 
          [data]="gesetzgebungTimeline" 
          [height]="400">
        </app-timeline-chart>
      </section>
      }
      

      @if (insights) {
        <section class="insights">
          <div class="insight-card">
            <h3>Fast-Track Gesetzgebung</h3>
            <p>{{ insights.fastTrackPercentage }}% aller Gesetze in WP 18-21 
               ({{ insights.fastTrackCount | number }} von {{ insights.totalLegislativeCount | number }}) 
               wurden innerhalb von 30 Tagen vom ersten Parlamentsakt bis zur Verkündung verabschiedet.</p>
          </div>
          <div class="insight-card">
            <h3>Kontrolle vor Gesetzgebung</h3>
            <p>{{ insights.controlPercentage }}% aller parlamentarischen Aktivitäten 
               ({{ insights.controlCount | number }} von {{ insights.totalActivities | number }}) 
               sind Anfragen an die Regierung, nur {{ insights.legislativePercentage }}% 
               ({{ insights.legislativeCount | number }}) sind Gesetzentwürfe.</p>
          </div>
          <div class="insight-card">
            <h3>Langwierige Gesetzgebung</h3>
            <p>{{ insights.slowLawsPercentage }}% der Gesetze 
               ({{ insights.slowLawsCount | number }} von {{ insights.totalLegislativeCount | number }}) 
               benötigten mehr als 180 Tage vom ersten Parlamentsakt bis zur Verkündung. 
               Die Mehrheit der Gesetze durchläuft den parlamentarischen Prozess deutlich schneller.</p>
          </div>
        </section>
      }

      @if (loading) { 
        <section class="loading">
          <p>Lade Daten...</p>
        </section>
      }

      @if (error) {
        <section class="error">
          <p>Fehler beim Laden der Daten: {{ error }}</p>
        </section>
      }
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

    .page-header h1 {
      font-size: 2.5rem;
      margin: 0 0 1rem 0;
      color: #1a1a1a;
    }

    .lead {
      font-size: 1.25rem;
      color: #666;
      margin: 0;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }

    .stat-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 2rem;
      border-radius: 12px;
      text-align: center;
      color: white;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
    }

    .stat-card h3 {
      font-size: 2.5rem;
      margin: 0 0 0.5rem 0;
      font-weight: bold;
    }

    .stat-card p {
      margin: 0;
      font-size: 1rem;
      opacity: 0.9;
    }

    .chart-section {
      margin-bottom: 3rem;
      background: white;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    .chart-section h2 {
      margin: 0 0 1.5rem 0;
      color: #1a1a1a;
      font-size: 1.75rem;
    }

    .insights {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .insight-card {
      background: #e3f2fd;
      padding: 1.5rem;
      border-radius: 12px;
      border-left: 4px solid #1976d2;
      transition: transform 0.2s;
    }

    .insight-card:hover {
      transform: translateX(4px);
    }

    .insight-card h3 {
      margin: 0 0 0.75rem 0;
      color: #1976d2;
      font-size: 1.25rem;
    }

    .insight-card p {
      margin: 0;
      color: #333;
      line-height: 1.6;
    }

    .loading, .error {
      text-align: center;
      padding: 2rem;
      font-size: 1.125rem;
    }

    .error {
      color: #d32f2f;
      background: #ffebee;
      border-radius: 8px;
    }

    @media (max-width: 768px) {
      .container {
        padding: 1rem;
      }

      .page-header h1 {
        font-size: 1.75rem;
      }

      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
      }

      .stat-card {
        padding: 1.5rem;
      }

      .stat-card h3 {
        font-size: 2rem;
      }

      .insights {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export default class OverviewPageComponent implements OnInit {
  private dipService = inject(DipDataService);
  private cdr = inject(ChangeDetectorRef);

  overviewStats: OverviewStats | null = null;
  insights: InsightsResponse | null = null;
  vorgangstypenData: any[] = [];
  gesetzgebungTimeline: any[] = [];
  loading = true;
  error: string | null = null;

  ngOnInit() {
    this.loadData();
  }

  private async loadData() {
    try {
      this.loading = true;
      this.error = null;

      // Load both overview stats and detailed statistics in parallel
      forkJoin({
        overview: this.dipService.getOverviewStats(),
        statistics: this.dipService.getStatistics(),
        insights: this.dipService.getInsights()
      }).subscribe({
        next: ({ overview, statistics, insights }) => {
          console.log('Data received:', { overview, statistics, insights });

          // Set overview stats
          this.overviewStats = overview;
          this.insights = insights;

          // Transform data for Treemap
          this.vorgangstypenData = this.transformToTreemap(statistics.byVorgangstyp);

          // Transform data for Timeline
          this.gesetzgebungTimeline = statistics.byWahlperiode.map(item => ({
            wp: item.wp,
            fastTrack: item.fastTrack,
            normal: item.normal,
            slow: item.slow,
          }));

          console.log('Data transformed:', {
            overviewStats: this.overviewStats,
            insights: this.insights,
            vorgangstypenData: this.vorgangstypenData.length,
            gesetzgebungTimeline: this.gesetzgebungTimeline.length
          });

          this.loading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading data:', err);
          this.error = 'Fehler beim Laden der Daten. Bitte später erneut versuchen.';
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
    } catch (err) {
      console.error('Error in loadData:', err);
      this.error = 'Unerwarteter Fehler beim Laden der Daten.';
      this.loading = false;
    }
  }

  private transformToTreemap(data: any[]): any[] {
    // Group by categories
    const grouped = this.groupVorgangstypen(data);

    // Transform to treemap format
    return Object.entries(grouped).map(([category, items]: [string, any]) => ({
      name: category,
      children: items.map((item: any) => ({
        name: item.typ,
        value: item.count,
      })),
    }));
  }

  private groupVorgangstypen(data: any[]) {
    return {
      'Fragen & Anfragen': data.filter(v =>
        v.typ.includes('Frage') || v.typ.includes('Anfrage')
      ),
      'Gesetzgebung': data.filter(v =>
        v.typ.includes('Gesetz')
      ),
      'Anträge': data.filter(v =>
        v.typ.includes('Antrag')
      ),
      'Sonstige': data.filter(v =>
        !v.typ.includes('Frage') &&
        !v.typ.includes('Anfrage') &&
        !v.typ.includes('Gesetz') &&
        !v.typ.includes('Antrag')
      ),
    };
  }
}
