import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreemapChartComponent } from '../components/charts/treemap-chart.component';
import { VorgaengeModalComponent } from '../components/vorgaenge-modal.component';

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

@Component({
  selector: 'app-vorgaenge-page',
  standalone: true,
  imports: [CommonModule, TreemapChartComponent, VorgaengeModalComponent],
  styleUrl: './vorgaenge.page.css',
  templateUrl: './vorgaenge.page.html',
})
export default class VorgaengePageComponent implements OnInit {
  private cdr = inject(ChangeDetectorRef);

  stats: VorgaengeStats | null = null;
  treemapData: any[] = [];
  loading = true;
  error: string | null = null;

  showModal = false;
  selectedTyp = '';
  vorgaengeList: any[] = [];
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
