import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { TimelineChartComponent } from '../components/charts/timeline-chart.component';
import { DipDataService, LegislativeStats } from '../services/dip-data.service';
import { InitiatorCardComponent } from '../components/initiator-card.component';
import { InitiatorVorgaengeModalComponent } from '../components/modals/initiator-vorgaenge-modal.component';

@Component({
  selector: 'app-gesetzgebung-page',
  standalone: true,
  imports: [CommonModule, TimelineChartComponent, InitiatorCardComponent, InitiatorVorgaengeModalComponent],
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

  showInitiatorModal = false;
  selectedInitiator = '';
  @ViewChild(InitiatorVorgaengeModalComponent) initiatorModal?: InitiatorVorgaengeModalComponent;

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
