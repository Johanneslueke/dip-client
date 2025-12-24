import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, map } from 'rxjs';

export interface OverviewStats {
  totalVorgaenge: number;
  totalVorgangstypen: number;
  totalAktivitaeten: number;
  totalPlenarprotokolle: number;
  totalDrucksachen: number;
}

export interface InsightsResponse {
  fastTrackPercentage: number;
  fastTrackCount: number;
  totalLegislativeCount: number;
  controlPercentage: number;
  legislativePercentage: number;
  controlCount: number;
  legislativeCount: number;
  totalActivities: number;
  slowLawsCount: number;
  slowLawsPercentage: number;
}

export interface StatisticsResponse {
  overview: {
    totalVorgaenge: number;
    totalGesetze: number;
    successRate: number;
  };
  byWahlperiode: Array<{
    wp: number;
    total: number;
    enacted: number;
    successRate: number;
    fastTrack: number;
    normal: number;
    slow: number;
  }>;
  byVorgangstyp: Array<{
    typ: string;
    count: number;
    percentage: number;
  }>;
}

@Injectable({ providedIn: 'root' })
export class DipDataService {
  private http = inject(HttpClient);

  private statisticsCache$?: Observable<StatisticsResponse>;

  getStatistics(): Observable<StatisticsResponse> {
    if (!this.statisticsCache$) {
      this.statisticsCache$ = this.http
        .get<StatisticsResponse>('/api/v1/statistics')
        .pipe(shareReplay(1));
    }
    return this.statisticsCache$;
  }

  getOverviewStats(): Observable<OverviewStats> {
    return this.http.get<OverviewStats>('/api/v1/overview');
  }

  getInsights(): Observable<InsightsResponse> {
    return this.http.get<InsightsResponse>('/api/v1/insights');
  }

  getVorgaenge(params: {
    wahlperiode?: number;
    typ?: string;
    limit?: number;
    offset?: number;
  }): Observable<any> {
    return this.http.get('/api/v1/vorgaenge', { params });
  }

  getVorgangDetail(id: string): Observable<any> {
    return this.http.get(`/api/v1/vorgaenge/${id}`);
  }

  // Für Treemap Data
  getVorgangstypenHierarchy(): Observable<any[]> {
    return this.getStatistics().pipe(
      map(stats => {
        // Group by categories
        const grouped = this.groupVorgangstypen(stats.byVorgangstyp);
        return this.transformToTreemap(grouped);
      })
    );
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

  private transformToTreemap(grouped: any) {
    return Object.entries(grouped).map(([category, items]: [string, any]) => ({
      name: category,
      children: items.map((item: any) => ({
        name: item.typ,
        value: item.count,
      })),
    }));
  }
}