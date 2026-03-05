import { Component, Input, Output, EventEmitter, ChangeDetectorRef, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericModalComponent } from './generic-modal.component';
import { DipDataService } from '../../services/dip-data.service';
import { Aktivitaet } from '../../models/aktivitaet.model';
import { Subject, takeUntil } from 'rxjs';
import { ListFiltersComponent } from '../list-filters.component';
import { AktivitaetDetailsComponent, AktivitaetDetails } from '../aktivitaet-details.component';
import { VorgangDetailsComponent, VorgangDetails } from '../vorgang-details.component';
import { AktivitaetListItemComponent } from '../aktivitaet-list-item.component';

@Component({
    selector: 'app-aktivitaeten-modal',
    standalone: true,
    imports: [CommonModule, GenericModalComponent, ListFiltersComponent, AktivitaetDetailsComponent, VorgangDetailsComponent, AktivitaetListItemComponent],
    templateUrl: './aktivitaeten-modal.component.html',
    styleUrl: './aktivitaeten-modal.component.css',
})
export class AktivitaetenModalComponent implements OnDestroy {
    private cdr = inject(ChangeDetectorRef);
    private dipDataService = inject(DipDataService);
    private destroy$ = new Subject<void>();

    @Input() show = false;
    @Input() selectedCategory = '';
    @Output() close = new EventEmitter<void>();

    aktivitaetenList: Aktivitaet[] = [];
    loading = false;
    totalAktivitaeten = 0;
    currentOffset = 0;
    readonly limit = 50;

    // Details view
    showDetails = false;
    selectedAktivitaet: AktivitaetDetails | null = null;
    loadingDetails = false;

    // Vorgang details view
    showVorgangDetails = false;
    selectedVorgang: VorgangDetails | null = null;
    loadingVorgangDetails = false;

    // Filter state
    availableWahlperioden: number[] = [];
    filterWahlperiode: number | null = null;

    availableAktivitaetsarten: string[] = [];
    filterAktivitaetsart: string | null = null;

    dateRange: { minDatum: string; maxDatum: string } | null = null;
    filterDateFrom: string | null = null;
    filterDateTo: string | null = null;

    filterSort: string = 'datum_desc';

    get modalTitle(): string {
        if (this.showVorgangDetails) {
            return 'Vorgang Details';
        }
        return this.showDetails ? 'Aktivität Details' : `Aktivitäten: ${this.selectedCategory}`;
    }

    get isModalLoading(): boolean {
        return this.loading || this.loadingDetails || this.loadingVorgangDetails;
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }

    onOpen(category: string) {
        this.selectedCategory = category;
        this.show = true;
        this.aktivitaetenList = [];
        this.currentOffset = 0;
        this.resetFilters();
        this.loadFilterOptions(category);
        this.fetchAktivitaeten();
    }


    onClose() {
        this.show = false;
        this.selectedCategory = '';
        this.aktivitaetenList = [];
        this.showDetails = false;
        this.selectedAktivitaet = null;
        this.resetFilters();
        this.close.emit();
    }

    onAktivitaetClick(aktivitaetId: string) {
        this.loadingDetails = true;
        this.showDetails = true;
        this.cdr.markForCheck();

        this.dipDataService.getAktivitaetDetail(aktivitaetId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (data) => {
                    this.selectedAktivitaet = data;
                    this.loadingDetails = false;
                    this.cdr.markForCheck();
                },
                error: (error) => {
                    console.error('Error loading aktivitaet details:', error);
                    this.selectedAktivitaet = null;
                    this.loadingDetails = false;
                    this.cdr.markForCheck();
                }
            });
    }

    onVorgangClick(vorgangId: string) {
        this.loadingVorgangDetails = true;
        this.showVorgangDetails = true;
        this.showDetails = false;
        this.cdr.markForCheck();

        this.dipDataService.getVorgangDetail(vorgangId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (data) => {
                    this.selectedVorgang = data;
                    this.loadingVorgangDetails = false;
                    this.cdr.markForCheck();
                },
                error: (error) => {
                    console.error('Error loading vorgang details:', error);
                    this.selectedVorgang = null;
                    this.loadingVorgangDetails = false;
                    this.cdr.markForCheck();
                }
            });
    }

    onDrucksacheClick(pdfUrl: string) {
        window.open(pdfUrl, '_blank');
    }

    onBackToAktivitaet() {
        this.showVorgangDetails = false;
        this.selectedVorgang = null;
        this.showDetails = true;
        this.cdr.markForCheck();
    }

    onBackToList() {
        this.showDetails = false;
        this.selectedAktivitaet = null;
        this.showVorgangDetails = false;
        this.selectedVorgang = null;
        this.cdr.markForCheck();
    }

    loadMore() {
        this.currentOffset += this.limit;
        this.fetchAktivitaeten();
    }

    onWahlperiodeChange(wahlperiode: number | null) {
        this.filterWahlperiode = wahlperiode;
        this.currentOffset = 0;
        this.aktivitaetenList = [];
        this.fetchAktivitaeten();
    }

    onAktivitaetsartChange(aktivitaetsart: string | null) {
        this.filterAktivitaetsart = aktivitaetsart;
        this.currentOffset = 0;
        this.aktivitaetenList = [];
        this.fetchAktivitaeten();
    }

    onDateChange(dateFilter: { dateFrom: string | null; dateTo: string | null }) {
        this.filterDateFrom = dateFilter.dateFrom;
        this.filterDateTo = dateFilter.dateTo;
        this.currentOffset = 0;
        this.aktivitaetenList = [];
        this.fetchAktivitaeten();
    }

    onSortChange(sort: string) {
        this.filterSort = sort;
        this.currentOffset = 0;
        this.aktivitaetenList = [];
        this.fetchAktivitaeten();
    }

    onResetFilters() {
        this.resetFilters();
        this.currentOffset = 0;
        this.aktivitaetenList = [];
        this.fetchAktivitaeten();
    }

    private resetFilters() {
        this.filterWahlperiode = null;
        this.filterAktivitaetsart = null;
        this.filterDateFrom = null;
        this.filterDateTo = null;
        this.filterSort = 'datum_desc';
    }

    private loadFilterOptions(category: string) {
        // Load filter options from API
        this.dipDataService.getAktivitaetenFilters({ kategorie: category })
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (filters) => {
                    this.availableWahlperioden = filters.wahlperioden;
                    this.availableAktivitaetsarten = filters.aktivitaetsarten;
                    this.dateRange = filters.dateRange;
                    this.cdr.markForCheck();
                },
                error: (err) => {
                    console.error('Error loading filter options:', err);
                }
            });
    }

    private fetchAktivitaeten() {
        this.loading = true;

        const params: any = {
            kategorie: this.selectedCategory,
            limit: this.limit,
            offset: this.currentOffset,
            sort: this.filterSort,
        };

        if (this.filterWahlperiode) {
            params.wahlperiode = this.filterWahlperiode;
        }
        if (this.filterAktivitaetsart) {
            params.aktivitaetsart = this.filterAktivitaetsart;
        }
        if (this.filterDateFrom) {
            params.dateFrom = this.filterDateFrom;
        }
        if (this.filterDateTo) {
            params.dateTo = this.filterDateTo;
        }

        this.dipDataService.getAktivitaetenByCategory(params)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (data) => {
                    this.aktivitaetenList = this.currentOffset === 0
                        ? data.data
                        : [...this.aktivitaetenList, ...data.data];
                    this.totalAktivitaeten = data.total;
                    this.loading = false;
                    this.cdr.markForCheck();
                },
                error: (err) => {
                    console.error('Error loading aktivitäten:', err);
                    this.loading = false;
                    this.cdr.markForCheck();
                }
            });
    }
}
