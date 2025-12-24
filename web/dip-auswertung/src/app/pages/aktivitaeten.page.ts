import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

interface AktivitaetenStats {
    overview: {
        totalAktivitaeten: number;
        totalAktivitaetsarten: number;
        avgPerWahlperiode: number;
        controlPercentage: number;
        legislativePercentage: number;
    };
    byAktivitaetsart: Array<{
        art: string;
        count: number;
        percentage: number;
        category: string;
    }>;
    byWahlperiode: Array<{
        wp: number;
        total: number;
        control: number;
        legislative: number;
        other: number;
    }>;
    topCategories: Array<{
        category: string;
        count: number;
        percentage: number;
    }>;
}

@Component({
    selector: 'app-aktivitaeten-page',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="container">
      <header class="page-header">
        <h1>Parlamentarische Aktivitäten</h1>
        <p class="lead">Analyse von über 1,6 Millionen Aktivitäten (1972-2025)</p>
      </header>

      @if (stats) {
        <section class="stats-grid">
          <div class="stat-card primary">
            <div class="stat-value">{{ stats.overview.totalAktivitaeten | number }}</div>
            <div class="stat-label">Aktivitäten gesamt</div>
            <div class="stat-meta">Alle Wahlperioden</div>
          </div>
          <div class="stat-card accent">
            <div class="stat-value">{{ stats.overview.totalAktivitaetsarten }}</div>
            <div class="stat-label">Aktivitätsarten</div>
            <div class="stat-meta">Verschiedene Typen</div>
          </div>
          <div class="stat-card info">
            <div class="stat-value">{{ stats.overview.avgPerWahlperiode | number }}</div>
            <div class="stat-label">Ø pro Wahlperiode</div>
            <div class="stat-meta">Durchschnitt</div>
          </div>
          <div class="stat-card control">
            <div class="stat-value">{{ stats.overview.controlPercentage }}%</div>
            <div class="stat-label">Kontrolle</div>
            <div class="stat-meta">Anfragen & Fragen</div>
          </div>
        </section>

        <section class="chart-section">
          <h2>Entwicklung über Wahlperioden</h2>
          <p class="section-description">
            Verteilung der Aktivitäten nach Kategorie
          </p>
          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>WP</th>
                  <th class="num">Gesamt</th>
                  <th class="num">Kontrolle</th>
                  <th class="num">Gesetzgebung</th>
                  <th class="num">Sonstige</th>
                </tr>
              </thead>
              <tbody>
                @for (wp of stats.byWahlperiode; track wp.wp) {
                  <tr>
                    <td><strong>{{ wp.wp }}</strong></td>
                    <td class="num">{{ wp.total | number }}</td>
                    <td class="num">
                      <span class="badge control">{{ wp.control | number }}</span>
                    </td>
                    <td class="num">
                      <span class="badge legislative">{{ wp.legislative | number }}</span>
                    </td>
                    <td class="num">{{ wp.other | number }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>

        <section class="insights-section">
          <h2>Top Kategorien</h2>
          <div class="categories-grid">
            @for (cat of stats.topCategories; track cat.category) {
              <div class="category-card">
                <div class="category-header">
                  <h3>{{ cat.category }}</h3>
                  <div class="category-percent">{{ cat.percentage }}%</div>
                </div>
                <div class="category-count">{{ cat.count | number }} Aktivitäten</div>
                <div class="progress-bar">
                  <div class="progress-fill" [style.width.%]="cat.percentage"></div>
                </div>
              </div>
            }
          </div>
        </section>

        <section class="analysis-section">
          <h2>Alle Aktivitätsarten</h2>
          <p class="section-description">
            Detaillierte Aufschlüsselung nach Aktivitätsart
          </p>
          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Aktivitätsart</th>
                  <th>Kategorie</th>
                  <th class="num">Anzahl</th>
                  <th class="num">Anteil</th>
                </tr>
              </thead>
              <tbody>
                @for (art of stats.byAktivitaetsart; track art.art) {
                  <tr>
                    <td>{{ art.art }}</td>
                    <td>
                      <span class="badge" 
                            [class.control]="art.category === 'Kontrolle'"
                            [class.legislative]="art.category === 'Gesetzgebung'"
                            [class.other]="art.category === 'Sonstige'">
                        {{ art.category }}
                      </span>
                    </td>
                    <td class="num">{{ art.count | number }}</td>
                    <td class="num">{{ art.percentage }}%</td>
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
          <p>Lade Aktivitätsdaten...</p>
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
      color:black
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
    .stat-card.control { border-left-color: #ef4444; }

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

    .badge.control {
      background: #fee2e2;
      color: #991b1b;
    }

    .badge.legislative {
      background: #dbeafe;
      color: #1e40af;
    }

    .badge.other {
      background: #f3f4f6;
      color: #4b5563;
    }

    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .category-card {
      padding: 1.5rem;
      background: #f8f9fa;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .category-card:hover {
      background: #e9ecef;
      transform: translateY(-2px);
    }

    .category-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .category-header h3 {
      margin: 0;
      font-size: 1.125rem;
      color: #1a1a1a;
    }

    .category-percent {
      font-size: 1.5rem;
      font-weight: bold;
      color: #667eea;
    }

    .category-count {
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
    }
  `],
})
export default class AktivitaetenPageComponent implements OnInit {
    private cdr = inject(ChangeDetectorRef);

    stats: AktivitaetenStats | null = null;
    loading = true;
    error: string | null = null;

    ngOnInit() {
        this.loadData();
    }

    private async loadData() {
        try {
            this.loading = true;
            this.error = null;

            const response = await fetch('/api/v1/aktivitaeten');
            if (!response.ok) {
                throw new Error('Failed to load data');
            }

            this.stats = await response.json();
            this.loading = false;
            this.cdr.markForCheck();
        } catch (err) {
            console.error('Error loading data:', err);
            this.error = 'Fehler beim Laden der Aktivitätsdaten.';
            this.loading = false;
            this.cdr.markForCheck();
        }
    }
}
