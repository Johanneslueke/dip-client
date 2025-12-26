import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { TimelineChartComponent } from '../components/charts/timeline-chart.component';
import { DipDataService, LegislativeStats } from '../services/dip-data.service';
import { InitiatorCardComponent } from '../components/initiator-card.component';
import { InitiatorVorgaengeModalComponent } from '../components/modals/initiator-vorgaenge-modal.component';
import { VorgaengeModalComponent } from '../components/modals/vorgaenge-modal.component';
import { Vorgang } from '../models/vorgang.model';

@Component({
  selector: 'app-gesetzgebung-page',
  standalone: true,
  imports: [CommonModule, TimelineChartComponent, InitiatorCardComponent, InitiatorVorgaengeModalComponent, VorgaengeModalComponent],
  templateUrl: './gesetzgebung.page.html',
  styleUrl: './gesetzgebung.page.css',
})
export default class GesetzgebungPageComponent implements OnInit, OnDestroy {
  private dipService = inject(DipDataService);
  private cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();

  stats: LegislativeStats | null = null;
  timelineData: any[] = [];
  loading = true;
  error: string | null = null;

  // Drill-down state
  isDrillDown = false;
  drillDownWP: number | null = null;
  breadcrumb = '';

  showInitiatorModal = false;
  selectedInitiator = '';
  @ViewChild(InitiatorVorgaengeModalComponent) initiatorModal?: InitiatorVorgaengeModalComponent;

  // Year modal state
  showYearModal = false;
  selectedYear: number | null = null;
  selectedYearWP: number | null = null;
  yearVorgaenge: Vorgang[] = [];
  yearVorgaengeLoading = false;
  yearVorgaengeTotal = 0;
  yearVorgaengeLimit = 50;
  yearVorgaengeOffset = 0;
  yearVorgaengeSort = 'datum_desc';

  ngOnInit() {
    this.loadData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadData() {
    console.log('Loading gesetzgebung data...');
    this.loading = true;
    this.error = null;

    this.dipService.getGesetzgebungStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (stats) => {
          console.log('Stats loaded:', stats);
          this.stats = stats;
          this.timelineData = stats.byWahlperiode.map(item => ({
          wp: item.wp,
          fastTrack: item.fastTrack,
          normal: item.normal,
          slow: item.slow,
        }));
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading data:', err);
          this.error = 'Fehler beim Laden der Gesetzgebungsdaten.';
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
  }

  onInitiatorClick(initiator: string) {
    this.selectedInitiator = initiator;
    this.showInitiatorModal = true;
    this.cdr.markForCheck();
    setTimeout(() => {
      this.initiatorModal?.onOpen(initiator);
    });
  }

  onCloseInitiatorModal() {
    this.showInitiatorModal = false;
    this.selectedInitiator = '';
    this.cdr.markForCheck();
  }

  onTimelineDrillDown(wp: number) {
    console.log('Drilling down into WP:', wp);
    this.drillDownWP = wp;
    this.isDrillDown = true;
    this.breadcrumb = `Zurück zur Übersicht (aus WP ${wp})`;

    this.dipService.getGesetzgebungByYear(wp)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log('Yearly data loaded:', response);
          this.timelineData = response.data.map(item => ({
            year: item.year,
            fastTrack: item.fastTrack,
            normal: item.normal,
            slow: item.slow,
          }));
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading yearly data:', err);
          // Fallback to overview on error
          this.onTimelineDrillUp();
        }
      });
  }

  onTimelineDrillUp() {
    console.log('Returning to overview');
    this.isDrillDown = false;
    this.drillDownWP = null;
    this.breadcrumb = '';

    // Restore WP-level data
    if (this.stats) {
      this.timelineData = this.stats.byWahlperiode.map(item => ({
        wp: item.wp,
        fastTrack: item.fastTrack,
        normal: item.normal,
        slow: item.slow,
      }));
    }
    this.cdr.markForCheck();
  }

  onYearClick(data: { year: number; wp: number }) {
    console.log('Year clicked:', data);
    this.selectedYear = data.year;
    this.selectedYearWP = data.wp;
    this.showYearModal = true;
    this.yearVorgaengeOffset = 0;
    this.loadYearVorgaenge();
  }

  private loadYearVorgaenge() {
    if (!this.selectedYear) return;

    this.yearVorgaengeLoading = true;
    this.dipService.getGesetzgebungByYearDetails(
      this.selectedYear,
      this.selectedYearWP || undefined,
      {
        limit: this.yearVorgaengeLimit,
        offset: this.yearVorgaengeOffset,
        sort: this.yearVorgaengeSort
      }
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log('Year vorgaenge loaded:', response);
          if (this.yearVorgaengeOffset === 0) {
            this.yearVorgaenge = response.data;
          } else {
            this.yearVorgaenge = [...this.yearVorgaenge, ...response.data];
          }
          this.yearVorgaengeTotal = response.total;
          this.yearVorgaengeLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading year vorgaenge:', err);
          this.yearVorgaengeLoading = false;
          this.cdr.markForCheck();
        }
      });
  }

  onCloseYearModal() {
    this.showYearModal = false;
    this.selectedYear = null;
    this.selectedYearWP = null;
    this.yearVorgaenge = [];
    this.yearVorgaengeOffset = 0;
    this.cdr.markForCheck();
  }

  onLoadMoreYearVorgaenge() {
    this.yearVorgaengeOffset += this.yearVorgaengeLimit;
    this.loadYearVorgaenge();
  }

  onYearVorgaengeSortChange(sort: string) {
    this.yearVorgaengeSort = sort;
    this.yearVorgaengeOffset = 0;
    this.loadYearVorgaenge();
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
