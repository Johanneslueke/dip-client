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
  templateUrl: './gesetzgebung.page.html',
  styleUrl: './gesetzgebung.page.css',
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
