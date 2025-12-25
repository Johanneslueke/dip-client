import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreemapChartComponent } from '../components/charts/treemap-chart.component';
import { VorgaengeModalComponent } from '../components/modals/vorgaenge-modal.component';
import { TypeCardComponent } from '../components/type-card.component';
import { DipDataService } from '../services/dip-data.service';
import { Subject, takeUntil } from 'rxjs';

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
  imports: [CommonModule, TreemapChartComponent, VorgaengeModalComponent, TypeCardComponent],
  styleUrl: './vorgaenge.page.css',
  templateUrl: './vorgaenge.page.html',
})
export default class VorgaengePageComponent implements OnInit, OnDestroy {
  private cdr = inject(ChangeDetectorRef);
  private dipDataService = inject(DipDataService);
  private destroy$ = new Subject<void>();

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

  // Filter state
  private filters = {
    wahlperiode: null as number | null,
    initiative: null as string | null,
    sachgebiet: null as string | null,
    beratungsstand: null as string | null,
    dateFrom: null as string | null,
    dateTo: null as string | null,
    hasDrucksachen: null as string | null,
    sort: 'datum_desc'
  };

  get filterWahlperiode() { return this.filters.wahlperiode; }
  get filterInitiative() { return this.filters.initiative; }
  get filterSachgebiet() { return this.filters.sachgebiet; }
  get filterBeratungsstand() { return this.filters.beratungsstand; }
  get filterDateFrom() { return this.filters.dateFrom; }
  get filterDateTo() { return this.filters.dateTo; }
  get filterHasDrucksachen() { return this.filters.hasDrucksachen; }
  get filterSort() { return this.filters.sort; }

  availableWahlperioden: number[] = [];
  availableInitiatives: string[] = [];
  availableSachgebiete: string[] = [];
  availableBeratungsstaende: string[] = [];
  dateRange: { minDatum: string; maxDatum: string } | null = null;

  ngOnInit() {
    this.loadData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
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

  openModal(typ: string) {
    this.selectedTyp = typ;
    this.showModal = true;
    this.vorgaengeList = [];
    this.currentOffset = 0;
    this.resetAllFilters();
    this.loadingVorgaenge = true;

    this.loadAvailableWahlperioden(typ);
    this.loadFilterOptions(typ);
    this.fetchVorgaenge(typ);
    this.cdr.markForCheck();
  }

  closeModal() {
    this.showModal = false;
    this.selectedTyp = '';
    this.vorgaengeList = [];
    this.currentOffset = 0;
    this.totalVorgaenge = 0;
    this.resetAllFilters();
    this.availableWahlperioden = [];
    this.availableInitiatives = [];
    this.availableSachgebiete = [];
    this.availableBeratungsstaende = [];
    this.dateRange = null;
  }

  loadMoreVorgaenge() {
    if (this.selectedTyp) {
      this.currentOffset += this.limit;
      this.fetchVorgaenge(this.selectedTyp);
    }
  }

  private fetchVorgaenge(typ: string) {
    this.loadingVorgaenge = true;

    const params = this.buildQueryParams(typ);

    this.dipDataService.getVorgaenge(params)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.vorgaengeList = this.currentOffset === 0
            ? data.data
            : [...this.vorgaengeList, ...data.data];
          this.totalVorgaenge = data.total;
          this.loadingVorgaenge = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading vorgänge:', err);
          this.loadingVorgaenge = false;
          this.cdr.markForCheck();
        }
      });
  }

  private buildQueryParams(typ: string) {
    return {
      typ,
      limit: this.limit,
      offset: this.currentOffset,
      sort: this.filters.sort,
      ...(this.filters.wahlperiode !== null && { wahlperiode: this.filters.wahlperiode }),
      ...(this.filters.initiative && { initiative: this.filters.initiative }),
      ...(this.filters.sachgebiet && { sachgebiet: this.filters.sachgebiet }),
      ...(this.filters.beratungsstand && { beratungsstand: this.filters.beratungsstand }),
      ...(this.filters.dateFrom && { dateFrom: this.filters.dateFrom }),
      ...(this.filters.dateTo && { dateTo: this.filters.dateTo }),
      ...(this.filters.hasDrucksachen !== null && { hasDrucksachen: this.filters.hasDrucksachen }),
    };
  }

  private loadAvailableWahlperioden(typ: string) {
    this.dipDataService.getVorgaengeWahlperioden(typ)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.availableWahlperioden = data.wahlperioden || [];
        },
        error: (err) => {
          console.error('Error loading wahlperioden:', err);
          this.availableWahlperioden = [];
        }
      });
  }

  private loadFilterOptions(typ: string) {
    this.dipDataService.getVorgaengeFilters(typ)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.availableInitiatives = data.initiatives || [];
          this.availableSachgebiete = data.sachgebiete || [];
          this.availableBeratungsstaende = data.beratungsstaende || [];
          this.dateRange = data.dateRange || null;
        },
        error: (err) => {
          console.error('Error loading filter options:', err);
        }
      });
  }

  private applyFilter(updates: Partial<typeof this.filters>) {
    if (!this.selectedTyp) return;

    Object.assign(this.filters, updates);
    this.currentOffset = 0;
    this.vorgaengeList = [];
    this.fetchVorgaenge(this.selectedTyp);
  }

  applyWahlperiodeFilter(wahlperiode: number | null) {
    this.applyFilter({ wahlperiode });
  }

  applyInitiativeFilter(initiative: string | null) {
    this.applyFilter({ initiative });
  }

  applySachgebietFilter(sachgebiet: string | null) {
    this.applyFilter({ sachgebiet });
  }

  applyBeratungsstandFilter(beratungsstand: string | null) {
    this.applyFilter({ beratungsstand });
  }

  applyDateFilter(dateFrom: string | null, dateTo: string | null) {
    this.applyFilter({ dateFrom, dateTo });
  }

  applyDrucksachenFilter(hasDrucksachen: string | null) {
    this.applyFilter({ hasDrucksachen });
  }

  applySortFilter(sort: string) {
    this.applyFilter({ sort });
  }

  private resetAllFilters() {
    Object.assign(this.filters, {
      wahlperiode: null,
      initiative: null,
      sachgebiet: null,
      beratungsstand: null,
      dateFrom: null,
      dateTo: null,
      hasDrucksachen: null,
      sort: 'datum_desc'
    });
  }

  resetFilters() {
    this.applyFilter({
      wahlperiode: null,
      initiative: null,
      sachgebiet: null,
      beratungsstand: null,
      dateFrom: null,
      dateTo: null,
      hasDrucksachen: null,
      sort: 'datum_desc'
    });
  }
}