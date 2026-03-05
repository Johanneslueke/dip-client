import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, map } from 'rxjs';
import { AktivitaetenStats } from '../models/aktivitaeten-stats.model';
import { Aktivitaet } from '../models/aktivitaet.model';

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

export interface LegislativeStats {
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

export interface YearlyStatsResponse {
  data: Array<{
    year: number;
    total: number;
    fastTrack: number;
    normal: number;
    slow: number;
  }>;
  wahlperiode: number | null;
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

  getGesetzgebungStats(): Observable<LegislativeStats> {
    return this.http.get<LegislativeStats>('/api/v1/gesetzgebung');
  }

  getGesetzgebungByYear(wahlperiode?: number): Observable<YearlyStatsResponse> {
    const params: any = {};
    if (wahlperiode !== undefined) {
      params.wahlperiode = wahlperiode;
    }
    return this.http.get<YearlyStatsResponse>('/api/v1/gesetzgebung/by-year', { params });
  }

  getGesetzgebungByYearDetails(year: number, wahlperiode?: number, filters?: {
    limit?: number;
    offset?: number;
    sort?: string;
  }): Observable<{ data: any[]; total: number; limit: number; offset: number; year: number; wahlperiode: number | null }> {
    const params: any = { year: year.toString() };
    if (wahlperiode !== undefined) {
      params.wahlperiode = wahlperiode.toString();
    }
    if (filters?.limit) params.limit = filters.limit.toString();
    if (filters?.offset) params.offset = filters.offset.toString();
    if (filters?.sort) params.sort = filters.sort;

    return this.http.get<any>('/api/v1/gesetzgebung/by-year-details', { params });
  }

  getAktivitaeten(): Observable<AktivitaetenStats> {
    return this.http.get<AktivitaetenStats>('/api/v1/aktivitaeten');
  }

  getAktivitaetenByCategory(params: {
    kategorie?: string;
    wahlperiode?: number;
    aktivitaetsart?: string;
    dateFrom?: string;
    dateTo?: string;
    sort?: string;
    limit?: number;
    offset?: number;
  }): Observable<{ data: Aktivitaet[]; total: number; limit: number; offset: number }> {
    return this.http.get<{ data: Aktivitaet[]; total: number; limit: number; offset: number }>('/api/v1/aktivitaeten/list', {
      params: params as any
    });
  }

  getAktivitaetenFilters(params: {
    kategorie?: string;
  }): Observable<{
    wahlperioden: number[];
    aktivitaetsarten: string[];
    dateRange: { minDatum: string; maxDatum: string };
  }> {
    return this.http.get<any>('/api/v1/aktivitaeten/filters', {
      params: params as any
    });
  }

  getAktivitaetDetail(id: string): Observable<any> {
    return this.http.get(`/api/v1/aktivitaeten/${id}`);
  }

  getVorgaenge(params: {
    typ?: string;
    wahlperiode?: number;
    initiative?: string;
    sachgebiet?: string;
    beratungsstand?: string;
    dateFrom?: string;
    dateTo?: string;
    hasDrucksachen?: string;
    sort?: string;
    limit?: number;
    offset?: number;
  }): Observable<{ data: any[]; total: number; limit: number; offset: number }> {
    return this.http.get<{ data: any[]; total: number; limit: number; offset: number }>('/api/v1/vorgaenge', { params: params as any });
  }

  getVorgangDetail(id: string): Observable<any> {
    return this.http.get(`/api/v1/vorgaenge/${id}`);
  }

  getVorgaengeWahlperioden(typ: string): Observable<{ wahlperioden: number[] }> {
    return this.http.get<{ wahlperioden: number[] }>(`/api/v1/vorgaenge/wahlperioden`, {
      params: { typ }
    });
  }

  getVorgaengeFilters(typ: string): Observable<{
    initiatives: string[];
    sachgebiete: string[];
    beratungsstaende: string[];
    dateRange: { minDatum: string; maxDatum: string };
  }> {
    return this.http.get<any>(`/api/v1/vorgaenge/filters`, {
      params: { typ }
    });
  }

  getVorgaengeByInitiative(params: any): Observable<{ data: any[]; total: number; limit: number; offset: number }> {
    const queryParams = new URLSearchParams(
      Object.entries(params)
        .filter(([_, v]) => v != null)
        .reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {})
    ).toString();
    return this.http.get<{ data: any[]; total: number; limit: number; offset: number }>(`/api/v1/vorgaenge/by-initiative?${queryParams}`);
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