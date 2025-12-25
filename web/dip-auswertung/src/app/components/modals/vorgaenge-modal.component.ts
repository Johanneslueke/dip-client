import { Component, Input, Output, EventEmitter, ChangeDetectorRef, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericModalComponent } from './generic-modal.component';
import { ListFiltersComponent } from '../list-filters.component';
import { VorgangDetailsComponent, VorgangDetails } from '../vorgang-details.component';
import { DipDataService } from '../../services/dip-data.service';
import { Subject, takeUntil } from 'rxjs';

interface Vorgang {
    id: string;
    titel: string;
    vorgangstyp: string;
    wahlperiode: number;
    datum: string;
    drucksachen_count: number;
}

@Component({
    selector: 'app-vorgaenge-modal',
    standalone: true,
    imports: [CommonModule, GenericModalComponent, ListFiltersComponent, VorgangDetailsComponent],
    templateUrl: './vorgaenge-modal.component.html',
    styleUrl: './vorgaenge-modal.component.css',
})
export class VorgaengeModalComponent implements OnDestroy {
    private cdr = inject(ChangeDetectorRef);
    private dipDataService = inject(DipDataService);
    private destroy$ = new Subject<void>();

    @Input() show = false;
    @Input() selectedTyp = '';
    @Input() vorgaengeList: Vorgang[] = [];
    @Input() loading = false;
    @Input() totalVorgaenge = 0;

    @Input() availableWahlperioden: number[] = [];
    @Input() filterWahlperiode: number | null = null;

    @Input() availableInitiatives: string[] = [];
    @Input() filterInitiative: string | null = null;

    @Input() availableSachgebiete: string[] = [];
    @Input() filterSachgebiet: string | null = null;

    @Input() availableBeratungsstaende: string[] = [];
    @Input() filterBeratungsstand: string | null = null;

    @Input() dateRange: { minDatum: string; maxDatum: string } | null = null;
    @Input() filterDateFrom: string | null = null;
    @Input() filterDateTo: string | null = null;

    @Input() filterHasDrucksachen: string | null = null;
    @Input() filterSort: string = 'datum_desc';

    @Output() close = new EventEmitter<void>();
    @Output() loadMore = new EventEmitter<void>();
    @Output() wahlperiodeFilterChange = new EventEmitter<number | null>();
    @Output() initiativeFilterChange = new EventEmitter<string | null>();
    @Output() sachgebietFilterChange = new EventEmitter<string | null>();
    @Output() beratungsstandFilterChange = new EventEmitter<string | null>();
    @Output() dateFilterChange = new EventEmitter<{ dateFrom: string | null; dateTo: string | null }>();
    @Output() drucksachenFilterChange = new EventEmitter<string | null>();
    @Output() sortFilterChange = new EventEmitter<string>();
    @Output() resetFilters = new EventEmitter<void>();

    showDetails = false;
    selectedVorgang: VorgangDetails | null = null;
    loadingDetails = false;

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }

    get modalTitle(): string {
        return this.showDetails ? 'Vorgang Details' : this.selectedTyp;
    }

    get isModalLoading(): boolean {
        return this.loading || this.loadingDetails;
    }

    onClose() {
        this.showDetails = false;
        this.selectedVorgang = null;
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

    onBackToList() {
        this.showDetails = false;
        this.selectedVorgang = null;
    }

    onDrucksacheClick(pdfUrl: string) {
        window.open(pdfUrl, '_blank');
    }

    onLoadMore() {
        this.loadMore.emit();
    }

    onWahlperiodeChange(value: number | null) {
        this.wahlperiodeFilterChange.emit(value);
    }

    onInitiativeChange(value: string | null) {
        this.initiativeFilterChange.emit(value);
    }

    onSachgebietChange(value: string | null) {
        this.sachgebietFilterChange.emit(value);
    }

    onBeratungsstandChange(value: string | null) {
        this.beratungsstandFilterChange.emit(value);
    }

    onDateChange(event: { dateFrom: string | null; dateTo: string | null }) {
        this.dateFilterChange.emit(event);
    }

    onDrucksachenFilterChange(value: string | null) {
        this.drucksachenFilterChange.emit(value);
    }

    onSortChange(value: string) {
        this.sortFilterChange.emit(value);
    }

    onResetFilters() {
        this.resetFilters.emit();
    }
}
