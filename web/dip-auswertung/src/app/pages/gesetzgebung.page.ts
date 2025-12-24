
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineChartComponent } from '../components/charts/timeline-chart.component';
import { DipDataService } from '../services/dip-data.service';

interface LegislativeStats {
  overview: {
    totalVorgaenge: number;
    enactedLaws: number;
    successRate: number;
    avgDuration: number;
  };
  byWahlperiode: Array<{
    wp: number;
    total: number;
    enacted: number;
    successRate: number;
    avgDuration: number;
    fastTrack: number;
    normal: number;
    slow: number;
  }>;
  speedDistribution: {
    fastTrack: number;
    normal: number;
    slow: number;
    fastTrackPercent: number;
    normalPercent: number;
    slowPercent: number;
  };
  topInitiators: Array<{
    initiator: string;
    count: number;
    enacted: number;
    successRate: number;
  }>;
  allInitiators: Array<{
    initiator: string;
    count: number;
    enacted: number;
    successRate: number;
  }>;
}

@Component({
  selector: 'app-gesetzgebung-page',
  standalone: true,
  imports: [CommonModule, TimelineChartComponent],
  template: `
    <div class="container">
      <header class="page-header">
        <h1>Gesetzgebung im Deutschen Bundestag</h1>
        <p class="lead">Analyse von über 11.000 Gesetzgebungsverfahren (1972-2025)</p>
      </header>

      @if (stats) {
        <section class="stats-grid">
          <div class="stat-card primary">
            <div class="stat-value">{{ stats.overview.totalVorgaenge | number }}</div>
            <div class="stat-label">Gesetzgebungsverfahren</div>
            <div class="stat-meta">Alle Wahlperioden</div>
          </div>
          <div class="stat-card success">
            <div class="stat-value">{{ stats.overview.enactedLaws | number }}</div>
            <div class="stat-label">Verkündete Gesetze</div>
            <div class="stat-meta">{{ stats.overview.successRate }}% Erfolgsquote</div>
          </div>
          <div class="stat-card info">
            <div class="stat-value">{{ stats.overview.avgDuration }}</div>
            <div class="stat-label">Ø Dauer (Tage)</div>
            <div class="stat-meta">Bis zur Verkündung</div>
          </div>
          <div class="stat-card accent">
            <div class="stat-value">{{ stats.speedDistribution.fastTrackPercent }}%</div>
            <div class="stat-label">Fast-Track</div>
            <div class="stat-meta">≤30 Tage ({{ stats.speedDistribution.fastTrack | number }} Gesetze)</div>
          </div>
        </section>

        <section class="chart-section">
          <h2>Gesetzgebungsgeschwindigkeit über Wahlperioden</h2>
          <p class="section-description">
            Verteilung der Durchlaufzeiten vom ersten Parlamentsakt bis zur Verkündung
          </p>
          <app-timeline-chart 
            [data]="timelineData" 
            [height]="450">
          </app-timeline-chart>
          <div class="legend-info">
            <div class="legend-item">
              <span class="legend-color fast"></span>
              <strong>Fast-Track (≤30 Tage):</strong> Eilverfahren, oft bei Krisen oder Haushaltsbegleitgesetzen
            </div>
            <div class="legend-item">
              <span class="legend-color normal"></span>
              <strong>Normal (31-180 Tage):</strong> Regulärer Gesetzgebungsprozess mit Beratungen
            </div>
            <div class="legend-item">
              <span class="legend-color slow"></span>
              <strong>Langwierig (>180 Tage):</strong> Komplexe Materien, Kompromissfindung
            </div>
          </div>
        </section>

        <section class="analysis-section">
          <h2>Analyse nach Wahlperiode</h2>
          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>WP</th>
                  <th>Zeitraum</th>
                  <th class="num">Verfahren</th>
                  <th class="num">Verkündet</th>
                  <th class="num">Erfolgsquote</th>
                  <th class="num">Ø Dauer</th>
                  <th class="num">Fast-Track</th>
                  <th class="num">Normal</th>
                  <th class="num">Langwierig</th>
                </tr>
              </thead>
              <tbody>
                @for (wp of stats.byWahlperiode; track wp.wp) {
                  <tr>
                    <td><strong>{{ wp.wp }}</strong></td>
                    <td>{{ getWahlperiodeYears(wp.wp) }}</td>
                    <td class="num">{{ wp.total | number }}</td>
                    <td class="num">{{ wp.enacted | number }}</td>
                    <td class="num">
                      <span class="badge" [class.high]="wp.successRate >= 40" 
                            [class.medium]="wp.successRate >= 20 && wp.successRate < 40"
                            [class.low]="wp.successRate < 20">
                        {{ wp.successRate }}%
                      </span>
                    </td>
                    <td class="num">{{ wp.avgDuration || '-' }}</td>
                    <td class="num">{{ wp.fastTrack | number }}</td>
                    <td class="num">{{ wp.normal | number }}</td>
                    <td class="num">{{ wp.slow | number }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>

        <section class="insights-section">
          <h2>Erkenntnisse</h2>
          <div class="insights-grid">
            <div class="insight-card highlight">
              <h3>🚀 Schnelle Reaktionsfähigkeit</h3>
              <p>
                <strong>{{ stats.speedDistribution.fastTrack | number }} Gesetze 
                ({{ stats.speedDistribution.fastTrackPercent }}%)</strong> wurden innerhalb von 30 Tagen 
                verabschiedet. Dies zeigt die hohe Reaktionsfähigkeit des Parlaments in Krisensituationen 
                (z.B. COVID-19 Pandemie 2020-2021).
              </p>
            </div>
            <div class="insight-card">
              <h3>📊 Regulärer Prozess dominiert</h3>
              <p>
                <strong>{{ stats.speedDistribution.normal | number }} Gesetze 
                ({{ stats.speedDistribution.normalPercent }}%)</strong> durchlaufen den regulären 
                Gesetzgebungsprozess von 1-6 Monaten mit ordentlichen Lesungen und Ausschussberatungen.
              </p>
            </div>
            <div class="insight-card">
              <h3>⏱️ Komplexität braucht Zeit</h3>
              <p>
                <strong>{{ stats.speedDistribution.slow | number }} Gesetze 
                ({{ stats.speedDistribution.slowPercent }}%)</strong> benötigten mehr als 6 Monate. 
                Meist handelt es sich um komplexe Reformvorhaben mit intensiven Kompromissverhandlungen.
              </p>
            </div>
          </div>
        </section>

        @if (stats.topInitiators.length > 0) {
          <section class="initiators-section">
            <h2>Top Initiatoren</h2>
            <p class="section-description">
              Akteure mit den meisten Gesetzesinitiativen
            </p>
            <div class="initiators-grid">
              @for (initiator of stats.topInitiators; track initiator.initiator) {
                <div class="initiator-card">
                  <div class="initiator-name">{{ initiator.initiator }}</div>
                  <div class="initiator-stats">
                    <div class="stat-row">
                      <span class="label">Initiativen:</span>
                      <span class="value">{{ initiator.count | number }}</span>
                    </div>
                    <div class="stat-row">
                      <span class="label">Verkündet:</span>
                      <span class="value">{{ initiator.enacted | number }}</span>
                    </div>
                    <div class="stat-row">
                      <span class="label">Erfolgsquote:</span>
                      <span class="value">{{ initiator.successRate }}%</span>
                    </div>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill" [style.width.%]="initiator.successRate"></div>
                  </div>
                </div>
              }
            </div>
          </section>
        }

        @if (stats.allInitiators.length > 0) {
          <section class="initiators-section">
            <h2>Restlichen Initiatoren</h2>
            <p class="section-description">
              Verbleibende Akteure 
            </p>
            <div class="initiators-grid">
              @for (initiator of stats.allInitiators.slice(5); track initiator.initiator) {
                <div class="initiator-card">
                  <div class="initiator-name">{{ initiator.initiator }}</div>
                  <div class="initiator-stats">
                    <div class="stat-row">
                      <span class="label">Initiativen:</span>
                      <span class="value">{{ initiator.count | number }}</span>
                    </div>
                    <div class="stat-row">
                      <span class="label">Verkündet:</span>
                      <span class="value">{{ initiator.enacted | number }}</span>
                    </div>
                    <div class="stat-row">
                      <span class="label">Erfolgsquote:</span>
                      <span class="value">{{ initiator.successRate }}%</span>
                    </div>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill" [style.width.%]="initiator.successRate"></div>
                  </div>
                </div>
              }
            </div>
          </section>
        }
      }

      @if (loading) {
        <section class="loading">
          <div class="spinner"></div>
          <p>Lade Gesetzgebungsdaten...</p>
        </section>
      }

      @if (error) {
        <section class="error">
          <p>❌ {{ error }}</p>
        </section>
      }
    </div>
  `,
  styles: [`
    .container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;
      color: black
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
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }

    .stat-card {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      border-left: 4px solid #667eea;
      transition: all 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
    }

    .stat-card.primary { border-left-color: #667eea; }
    .stat-card.success { border-left-color: #10b981; }
    .stat-card.info { border-left-color: #3b82f6; }
    .stat-card.accent { border-left-color: #f59e0b; }

    .stat-value {
      font-size: 2.5rem;
      font-weight: bold;
      color: #1a1a1a;
      margin-bottom: 0.5rem;
    }

    .stat-label {
      font-size: 1rem;
      color: #666;
      margin-bottom: 0.25rem;
    }

    .stat-meta {
      font-size: 0.875rem;
      color: #999;
    }

    .chart-section, .analysis-section, .insights-section, .initiators-section {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      margin-bottom: 2rem;
    }

    .chart-section h2, .analysis-section h2, .insights-section h2, .initiators-section h2 {
      margin: 0 0 1rem 0;
      color: #1a1a1a;
      font-size: 1.75rem;
    }

    .section-description {
      color: #666;
      margin: 0 0 1.5rem 0;
      font-size: 1rem;
    }

    .legend-info {
      margin-top: 1.5rem;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.5rem;
      font-size: 0.9rem;
    }

    .legend-item:last-child {
      margin-bottom: 0;
    }

    .legend-color {
      width: 20px;
      height: 20px;
      border-radius: 4px;
      flex-shrink: 0;
    }

    .legend-color.fast { background: #5470c6; }
    .legend-color.normal { background: #91cc75; }
    .legend-color.slow { background: #ee6666; }

    .table-wrapper {
      overflow-x: auto;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.95rem;
    }

    .data-table th {
      background: #f8f9fa;
      padding: 1rem;
      text-align: left;
      font-weight: 600;
      color: #333;
      border-bottom: 2px solid #dee2e6;
    }

    .data-table th.num {
      text-align: right;
    }

    .data-table td {
      padding: 0.875rem 1rem;
      border-bottom: 1px solid #e9ecef;
    }

    .data-table td.num {
      text-align: right;
      font-variant-numeric: tabular-nums;
    }

    .data-table tbody tr:hover {
      background: #f8f9fa;
    }

    .badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-weight: 600;
      font-size: 0.875rem;
    }

    .badge.high {
      background: #d1fae5;
      color: #065f46;
    }

    .badge.medium {
      background: #fef3c7;
      color: #92400e;
    }

    .badge.low {
      background: #fee2e2;
      color: #991b1b;
    }

    .insights-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 1.5rem;
    }

    .insight-card {
      padding: 1.5rem;
      background: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #667eea;
    }

    .insight-card.highlight {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      border-left-color: #f59e0b;
    }

    .insight-card h3 {
      margin: 0 0 1rem 0;
      color: #1a1a1a;
      font-size: 1.125rem;
    }

    .insight-card p {
      margin: 0;
      color: #333;
      line-height: 1.6;
    }

    .initiators-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .initiator-card {
      padding: 1.5rem;
      background: #f8f9fa;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .initiator-card:hover {
      background: #e9ecef;
      transform: translateY(-2px);
    }

    .initiator-name {
      font-weight: 600;
      font-size: 1.125rem;
      color: #1a1a1a;
      margin-bottom: 1rem;
    }

    .initiator-stats {
      margin-bottom: 1rem;
    }

    .stat-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      font-size: 0.9rem;
    }

    .stat-row .label {
      color: #666;
    }

    .stat-row .value {
      font-weight: 600;
      color: #1a1a1a;
    }

    .progress-bar {
      height: 8px;
      background: #dee2e6;
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      transition: width 0.3s ease;
    }

    .loading, .error {
      text-align: center;
      padding: 3rem;
    }

    .spinner {
      width: 40px;
      height: 40px;
      margin: 0 auto 1rem;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .error {
      color: #dc2626;
      background: #fee2e2;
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

      .stat-value {
        font-size: 2rem;
      }

      .insights-grid {
        grid-template-columns: 1fr;
      }

      .data-table {
        font-size: 0.875rem;
      }

      .data-table th, .data-table td {
        padding: 0.625rem 0.75rem;
      }
    }
  `],
})
export default class GesetzgebungPageComponent implements OnInit {
  private dipService = inject(DipDataService);
  private cdr = inject(ChangeDetectorRef);

  stats: LegislativeStats | null = null;
  timelineData: any[] = [];
  loading = true;
  error: string | null = null;

  ngOnInit() {
    this.loadData();
  }

  private async loadData() {
    try {
      console.log('Loading gesetzgebung data...');
      this.loading = true;
      this.error = null;

      const response = await fetch('/api/v1/gesetzgebung');
      console.log('API response status:', response.status);

      if (!response.ok) {
        throw new Error('Failed to load data');
      }

      this.stats = await response.json();
      console.log('Stats loaded:', this.stats);

      if (this.stats) {
        this.timelineData = this.stats.byWahlperiode.map(item => ({
          wp: item.wp,
          fastTrack: item.fastTrack,
          normal: item.normal,
          slow: item.slow,
        }));
      }

      this.loading = false;
      this.cdr.markForCheck();
    } catch (err) {
      console.error('Error loading data:', err);
      this.error = 'Fehler beim Laden der Gesetzgebungsdaten.';
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  getWahlperiodeYears(wp: number): string {
    const periods: { [key: number]: string } = {
      7: '1972-1976',
      8: '1976-1980',
      9: '1980-1983',
      10: '1983-1987',
      11: '1987-1990',
      12: '1990-1994',
      13: '1994-1998',
      14: '1998-2002',
      15: '2002-2005',
      16: '2005-2009',
      17: '2009-2013',
      18: '2013-2017',
      19: '2017-2021',
      20: '2021-2025',
      21: '2025-heute',
    };
    return periods[wp] || '-';
  }
}
