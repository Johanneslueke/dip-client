import { Component, Input, Output, EventEmitter, ChangeDetectorRef, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericModalComponent } from './generic-modal.component';
import { DipDataService } from '../../services/dip-data.service';
import { Vorgang } from '../../models/vorgang.model';
import { Subject, takeUntil } from 'rxjs';
import { ListFiltersComponent } from '../list-filters.component';
import { VorgangDetailsComponent, VorgangDetails } from '../vorgang-details.component';

@Component({
    selector: 'app-initiator-vorgaenge-modal',
    standalone: true,
    imports: [CommonModule, GenericModalComponent, ListFiltersComponent, VorgangDetailsComponent],
    templateUrl: './initiator-vorgaenge-modal.component.html',
    styleUrl: './initiator-vorgaenge-modal.component.css',
})
export class InitiatorVorgaengeModalComponent implements OnDestroy {
    private cdr = inject(ChangeDetectorRef);
    private dipDataService = inject(DipDataService);
    private destroy$ = new Subject<void>();

    @Input() show = false;
    @Input() selectedInitiator = '';
    @Output() close = new EventEmitter<void>();

    vorgaengeList: Vorgang[] = [];
    loading = false;
    totalVorgaenge = 0;
    currentOffset = 0;
    readonly limit = 50;

    // Details view
    showDetails = false;
    selectedVorgang: VorgangDetails | null = null;
    loadingDetails = false;

    // Filter state
    availableWahlperioden: number[] = [];
    filterWahlperiode: number | null = null;

    availableSachgebiete: string[] = [];
    filterSachgebiet: string | null = null;

    availableBeratungsstaende: string[] = [];
    filterBeratungsstand: string | null = null;

    dateRange: { minDatum: string; maxDatum: string } | null = null;
    filterDateFrom: string | null = null;
    filterDateTo: string | null = null;

    filterSort: string = 'datum_desc';

    get modalTitle(): string {
        return this.showDetails
            ? 'Vorgang Details'
            : `Gesetzesinitiativen: ${this.selectedInitiator}`;
    }

    get isModalLoading(): boolean {
        return this.loading || this.loadingDetails;
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }

    onOpen(initiator: string) {
        this.selectedInitiator = initiator;
        this.show = true;
        this.vorgaengeList = [];
        this.currentOffset = 0;
        this.resetFilters();
        this.loadFilterOptions();
        this.fetchVorgaenge();
    }

    onClose() {
        this.show = false;
        this.selectedInitiator = '';
        this.vorgaengeList = [];
        this.showDetails = false;
        this.selectedVorgang = null;
        this.resetFilters();
        this.close.emit();
    }

    onVorgangClick(vorgangId: string) {
        this.loadingDetails = true;
        this.showDetails = true;
        this.cdr.markForCheck();

        this.dipDataService.getVorgangDetail(vorgangId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (data) => {
                    this.selectedVorgang = data;
                    this.loadingDetails = false;
                    this.cdr.markForCheck();
                },
                error: (error) => {
                    console.error('Error loading vorgang details:', error);
                    this.selectedVorgang = null;
                    this.loadingDetails = false;
                    this.cdr.markForCheck();
                }
            });
    }

    onDrucksacheClick(pdfUrl: string) {
        window.open(pdfUrl, '_blank');
    }

    onBackToList() {
        this.showDetails = false;
        this.selectedVorgang = null;
        this.cdr.markForCheck();
    }

    loadMore() {
        this.currentOffset += this.limit;
        this.fetchVorgaenge();
    }

    onWahlperiodeChange(wahlperiode: number | null) {
        this.filterWahlperiode = wahlperiode;
        this.currentOffset = 0;
        this.fetchVorgaenge();
    }

    onSachgebietChange(sachgebiet: string | null) {
        this.filterSachgebiet = sachgebiet;
        this.currentOffset = 0;
        this.fetchVorgaenge();
    }

    onBeratungsstandChange(beratungsstand: string | null) {
        this.filterBeratungsstand = beratungsstand;
        this.currentOffset = 0;
        this.fetchVorgaenge();
    }

    onDateChange(event: { dateFrom: string | null; dateTo: string | null }) {
        this.filterDateFrom = event.dateFrom;
        this.filterDateTo = event.dateTo;
        this.currentOffset = 0;
        this.fetchVorgaenge();
    }

    onSortChange(value: string) {
        this.filterSort = value;
        this.currentOffset = 0;
        this.fetchVorgaenge();
    }

    onResetFilters() {
        this.resetFilters();
        this.fetchVorgaenge();
    }

    private resetFilters() {
        this.filterWahlperiode = null;
        this.filterSachgebiet = null;
        this.filterBeratungsstand = null;
        this.filterDateFrom = null;
        this.filterDateTo = null;
        this.filterSort = 'datum_desc';
        this.currentOffset = 0;
    }

    private loadFilterOptions() {
        // Load wahlperioden manually since we're filtering by initiative
        this.dipDataService
            .getStatistics()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (stats) => {
                    this.availableWahlperioden = stats.byWahlperiode.map(wp => wp.wp);
                    this.cdr.markForCheck();
                },
                error: (error) => {
                    console.error('Error loading wahlperioden:', error);
                }
            });

        // For now, we'll populate these dynamically from the data
        // In a production app, you might want a dedicated filters endpoint
        this.availableSachgebiete = [];
        this.availableBeratungsstaende = [];
        this.dateRange = null;
    }

    private fetchVorgaenge() {
        this.loading = true;
        this.cdr.markForCheck();

        const params = {
            initiative: this.selectedInitiator,
            limit: this.limit,
            offset: this.currentOffset,
            wahlperiode: this.filterWahlperiode,
            sachgebiet: this.filterSachgebiet,
            beratungsstand: this.filterBeratungsstand,
            dateFrom: this.filterDateFrom,
            dateTo: this.filterDateTo,
            sort: this.filterSort,
        };

        this.dipDataService
            .getVorgaengeByInitiative(params)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (response) => {
                    if (this.currentOffset === 0) {
                        this.vorgaengeList = response.data;
                    } else {
                        this.vorgaengeList = [...this.vorgaengeList, ...response.data];
                    }
                    this.totalVorgaenge = response.total;
                    this.loading = false;
                    this.cdr.markForCheck();
                },
                error: (error) => {
                    console.error('Error loading vorgaenge:', error);
                    this.loading = false;
                    this.cdr.markForCheck();
                }
            });
    }
}
