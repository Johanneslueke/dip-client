import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreemapChartComponent } from '../components/charts/treemap-chart.component';

interface VorgaengeStats {
    overview: {
        totalVorgaenge: number;
        totalVorgangstypen: number;
        avgPerWahlperiode: number;
        mostCommonType: string;
        mostCommonCount: number;
    };
    byVorgangstyp: Array<{
        typ: string;
        count: number;
        percentage: number;
        category: string;
    }>;
    byWahlperiode: Array<{
        wp: number;
        total: number;
        gesetzgebung: number;
        anfragen: number;
        antraege: number;
        other: number;
    }>;
    topTypes: Array<{
        typ: string;
        count: number;
        percentage: number;
    }>;
}

interface Vorgang {
    id: string;
    titel: string;
    vorgangstyp: string;
    wahlperiode: number;
    datum: string;
}

@Component({
    selector: 'app-vorgaenge-page',
    standalone: true,
    imports: [CommonModule, TreemapChartComponent],
    template: `
    <div class="container">
      <header class="page-header">
        <h1>Parlamentarische Vorgänge</h1>
        <p class="lead">Analyse von über 327.000 Vorgängen (1972-2025)</p>
      </header>

      @if (stats) {
        <section class="stats-grid">
          <div class="stat-card primary">
            <div class="stat-value">{{ stats.overview.totalVorgaenge | number }}</div>
            <div class="stat-label">Vorgänge gesamt</div>
            <div class="stat-meta">Alle Wahlperioden</div>
          </div>
          <div class="stat-card accent">
            <div class="stat-value">{{ stats.overview.totalVorgangstypen }}</div>
            <div class="stat-label">Vorgangstypen</div>
            <div class="stat-meta">Verschiedene Typen</div>
          </div>
          <div class="stat-card info">
            <div class="stat-value">{{ stats.overview.avgPerWahlperiode | number }}</div>
            <div class="stat-label">Ø pro Wahlperiode</div>
            <div class="stat-meta">Durchschnitt</div>
          </div>
          <div class="stat-card success">
            <div class="stat-value">{{ stats.overview.mostCommonCount | number }}</div>
            <div class="stat-label">Häufigster Typ</div>
            <div class="stat-meta">{{ stats.overview.mostCommonType }}</div>
          </div>
        </section>

        <section class="chart-section">
          <h2>Vorgangstypen Verteilung</h2>
          <p class="section-description">
            Hierarchische Darstellung der Vorgangstypen nach Kategorie
          </p>
          @if (treemapData.length > 0) {
            <app-treemap-chart 
              [data]="treemapData" 
              [height]="500">
            </app-treemap-chart>
          }
        </section>

        <section class="chart-section">
          <h2>Entwicklung über Wahlperioden</h2>
          <p class="section-description">
            Verteilung der Vorgänge nach Kategorie und Wahlperiode
          </p>
          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>WP</th>
                  <th class="num">Gesamt</th>
                  <th class="num">Gesetzgebung</th>
                  <th class="num">Anfragen</th>
                  <th class="num">Anträge</th>
                  <th class="num">Sonstige</th>
                </tr>
              </thead>
              <tbody>
                @for (wp of stats.byWahlperiode; track wp.wp) {
                  <tr>
                    <td><strong>{{ wp.wp }}</strong></td>
                    <td class="num">{{ wp.total | number }}</td>
                    <td class="num">
                      <span class="badge legislative">{{ wp.gesetzgebung | number }}</span>
                    </td>
                    <td class="num">
                      <span class="badge anfragen">{{ wp.anfragen | number }}</span>
                    </td>
                    <td class="num">
                      <span class="badge antraege">{{ wp.antraege | number }}</span>
                    </td>
                    <td class="num">{{ wp.other | number }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>

        <section class="insights-section">
          <h2>Top 10 Vorgangstypen</h2>
          <div class="types-grid">
            @for (type of stats.topTypes; track type.typ; let idx = $index) {
              <div class="type-card" [class.highlight]="idx < 3" (click)="openModal(type.typ)">
                <div class="type-header">
                  <div class="type-rank">#{{ idx + 1 }}</div>
                  <div class="type-percent">{{ type.percentage }}%</div>
                </div>
                <h3 class="type-name">{{ type.typ }}</h3>
                <div class="type-count">{{ type.count | number }} Vorgänge</div>
                <div class="progress-bar">
                  <div class="progress-fill" [style.width.%]="type.percentage"></div>
                </div>
              </div>
            }
          </div>
        </section>

        <section class="analysis-section">
          <h2>Alle Vorgangstypen</h2>
          <p class="section-description">
            Vollständige Aufschlüsselung nach Vorgangstyp und Kategorie
          </p>
          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Vorgangstyp</th>
                  <th>Kategorie</th>
                  <th class="num">Anzahl</th>
                  <th class="num">Anteil</th>
                </tr>
              </thead>
              <tbody>
                @for (typ of stats.byVorgangstyp; track typ.typ) {
                  <tr>
                    <td>{{ typ.typ }}</td>
                    <td>
                      <span class="badge" 
                            [class.legislative]="typ.category === 'Gesetzgebung'"
                            [class.anfragen]="typ.category === 'Fragen & Anfragen'"
                            [class.antraege]="typ.category === 'Anträge'"
                            [class.other]="typ.category === 'Sonstige'">
                        {{ typ.category }}
                      </span>
                    </td>
                    <td class="num">{{ typ.count | number }}</td>
                    <td class="num">{{ typ.percentage }}%</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }

      @if (loading) {
        <section class="loading">
          <div class="spinner"></div>
          <p>Lade Vorgangsdaten...</p>
        </section>
      }

      @if (error) {
        <section class="error">
          <p>❌ {{ error }}</p>
        </section>
      }

      @if (showModal) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2>{{ selectedTyp }}</h2>
              <button class="close-btn" (click)="closeModal()">✕</button>
            </div>
            <div class="modal-body">
              @if (loadingVorgaenge) {
                <div class="loading-inline">
                  <div class="spinner-small"></div>
                  <p>Lade Vorgänge...</p>
                </div>
              }
              @if (!loadingVorgaenge && vorgaengeList.length > 0) {
                <div class="vorgaenge-list">
                  @for (vorgang of vorgaengeList; track vorgang.id) {
                    <div class="vorgang-item">
                      <div class="vorgang-header">
                        <span class="vorgang-id">{{ vorgang.id }}</span>
                        <span class="vorgang-wp">WP {{ vorgang.wahlperiode }}</span>
                      </div>
                      <h4 class="vorgang-title">{{ vorgang.titel || 'Ohne Titel' }}</h4>
                      <div class="vorgang-meta">
                        <span class="vorgang-date">{{ vorgang.datum }}</span>
                      </div>
                    </div>
                  }
                </div>
                @if (totalVorgaenge > vorgaengeList.length) {
                  <div class="load-more">
                    <button class="load-more-btn" (click)="loadMoreVorgaenge()">
                      Mehr laden ({{ vorgaengeList.length }} von {{ totalVorgaenge | number }})
                    </button>
                  </div>
                }
              }
              @if (!loadingVorgaenge && vorgaengeList.length === 0) {
                <p class="no-data">Keine Vorgänge gefunden</p>
              }
            </div>
          </div>
        </div>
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
    .stat-card.accent { border-left-color: #f59e0b; }
    .stat-card.info { border-left-color: #3b82f6; }
    .stat-card.success { border-left-color: #10b981; }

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
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .chart-section, .analysis-section, .insights-section {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      margin-bottom: 2rem;
    }

    .chart-section h2, .analysis-section h2, .insights-section h2 {
      margin: 0 0 1rem 0;
      color: #1a1a1a;
      font-size: 1.75rem;
    }

    .section-description {
      color: #666;
      margin: 0 0 1.5rem 0;
      font-size: 1rem;
    }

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

    .badge.legislative {
      background: #dbeafe;
      color: #1e40af;
    }

    .badge.anfragen {
      background: #fee2e2;
      color: #991b1b;
    }

    .badge.antraege {
      background: #fef3c7;
      color: #92400e;
    }

    .badge.other {
      background: #f3f4f6;
      color: #4b5563;
    }

    .types-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .type-card {
      padding: 1.5rem;
      background: #f8f9fa;
      border-radius: 8px;
      transition: all 0.3s ease;
      cursor: pointer;
    }

    .type-card:hover {
      background: #e9ecef;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .type-card.highlight {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      border: 2px solid #f59e0b;
    }

    .type-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .type-rank {
      font-size: 1.5rem;
      font-weight: bold;
      color: #667eea;
    }

    .type-percent {
      font-size: 1.25rem;
      font-weight: bold;
      color: #333;
    }

    .type-name {
      margin: 0 0 0.5rem 0;
      font-size: 1rem;
      color: #1a1a1a;
      line-height: 1.3;
      min-height: 2.6em;
    }

    .type-count {
      color: #666;
      margin-bottom: 1rem;
      font-size: 0.9rem;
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

      .data-table {
        font-size: 0.875rem;
      }

      .data-table th, .data-table td {
        padding: 0.625rem 0.75rem;
      }

      .types-grid {
        grid-template-columns: 1fr;
      }
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 1rem;
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      max-width: 900px;
      width: 100%;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .modal-header h2 {
      margin: 0;
      font-size: 1.5rem;
      color: #1a1a1a;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #666;
      padding: 0.25rem 0.5rem;
      line-height: 1;
      transition: color 0.2s;
    }

    .close-btn:hover {
      color: #000;
    }

    .modal-body {
      padding: 1.5rem;
      overflow-y: auto;
      flex: 1;
    }

    .loading-inline {
      text-align: center;
      padding: 2rem;
    }

    .spinner-small {
      width: 30px;
      height: 30px;
      margin: 0 auto 1rem;
      border: 3px solid #f3f3f3;
      border-top: 3px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    .vorgaenge-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .vorgang-item {
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 8px;
      transition: all 0.2s;
    }

    .vorgang-item:hover {
      background: #e9ecef;
    }

    .vorgang-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .vorgang-id {
      font-size: 0.875rem;
      color: #666;
      font-family: monospace;
    }

    .vorgang-wp {
      font-size: 0.75rem;
      padding: 0.25rem 0.5rem;
      background: #667eea;
      color: white;
      border-radius: 4px;
      font-weight: 600;
    }

    .vorgang-title {
      margin: 0 0 0.5rem 0;
      font-size: 1rem;
      color: #1a1a1a;
      line-height: 1.4;
    }

    .vorgang-meta {
      display: flex;
      gap: 1rem;
      font-size: 0.875rem;
      color: #666;
    }

    .vorgang-date {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .load-more {
      margin-top: 1rem;
      text-align: center;
    }

    .load-more-btn {
      padding: 0.75rem 1.5rem;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
      transition: background 0.2s;
    }

    .load-more-btn:hover {
      background: #5568d3;
    }

    .no-data {
      text-align: center;
      color: #666;
      padding: 2rem;
    }
  `],
})
export default class VorgaengePageComponent implements OnInit {
    private cdr = inject(ChangeDetectorRef);

    stats: VorgaengeStats | null = null;
    treemapData: any[] = [];
    loading = true;
    error: string | null = null;

    showModal = false;
    selectedTyp = '';
    vorgaengeList: Vorgang[] = [];
    loadingVorgaenge = false;
    totalVorgaenge = 0;
    currentOffset = 0;
    readonly limit = 20;

    ngOnInit() {
        this.loadData();
    }

    private async loadData() {
        try {
            this.loading = true;
            this.error = null;

            const response = await fetch('/api/v1/vorgaenge');
            if (!response.ok) {
                throw new Error('Failed to load data');
            }

            this.stats = await response.json();

            if (this.stats) {
                this.treemapData = this.transformToTreemap(this.stats.byVorgangstyp);
            }

            this.loading = false;
            this.cdr.markForCheck();
        } catch (err) {
            console.error('Error loading data:', err);
            this.error = 'Fehler beim Laden der Vorgangsdaten.';
            this.loading = false;
            this.cdr.markForCheck();
        }
    }

    private transformToTreemap(data: any[]): any[] {
        const grouped = this.groupVorgangstypen(data);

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
                v.category === 'Fragen & Anfragen'
            ),
            'Gesetzgebung': data.filter(v =>
                v.category === 'Gesetzgebung'
            ),
            'Anträge': data.filter(v =>
                v.category === 'Anträge'
            ),
            'Sonstige': data.filter(v =>
                v.category === 'Sonstige'
            ),
        };
    }

    async openModal(typ: string) {
        this.selectedTyp = typ;
        this.showModal = true;
        this.vorgaengeList = [];
        this.currentOffset = 0;
        this.loadingVorgaenge = true;

        await this.fetchVorgaenge(typ);
        this.cdr.markForCheck();
    }

    closeModal() {
        this.showModal = false;
        this.selectedTyp = '';
        this.vorgaengeList = [];
        this.currentOffset = 0;
        this.totalVorgaenge = 0;
    }

    async loadMoreVorgaenge() {
        if (this.selectedTyp) {
            this.currentOffset += this.limit;
            await this.fetchVorgaenge(this.selectedTyp);
        }
    }

    private async fetchVorgaenge(typ: string) {
        try {
            this.loadingVorgaenge = true;

            const response = await fetch(
                `/api/v1/vorgaenge?typ=${encodeURIComponent(typ)}&limit=${this.limit}&offset=${this.currentOffset}`
            );

            if (!response.ok) {
                throw new Error('Failed to load vorgänge');
            }

            const data = await response.json();

            if (this.currentOffset === 0) {
                this.vorgaengeList = data.data;
            } else {
                this.vorgaengeList = [...this.vorgaengeList, ...data.data];
            }

            this.totalVorgaenge = data.total;
            this.loadingVorgaenge = false;
            this.cdr.markForCheck();
        } catch (err) {
            console.error('Error loading vorgänge:', err);
            this.loadingVorgaenge = false;
            this.cdr.markForCheck();
        }
    }
}
