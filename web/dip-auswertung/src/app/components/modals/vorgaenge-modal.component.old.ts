import { Component, Input, Output, EventEmitter, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ListFiltersComponent } from '../list-filters.component';
import { VorgangDetailsComponent, VorgangDetails } from '../vorgang-details.component';
import { GenericModalComponent } from "./generic-modal.component";

interface Vorgang {
    id: string;
    titel: string;
    vorgangstyp: string;
    wahlperiode: number;
    datum: string;
    drucksachen_count: number;
}

@Component({
    selector: 'app-vorgaenge-modal-old',
    standalone: true,
    imports: [CommonModule, ListFiltersComponent, VorgangDetailsComponent, GenericModalComponent],
    templateUrl: './vorgaenge-modal.component.old.html',
    styleUrl: './vorgaenge-modal.component.old.css',
})
export class VorgaengeModalComponentOld {
    private cdr = inject(ChangeDetectorRef);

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

    onClose() {
        this.showDetails = false;
        this.selectedVorgang = null;
        this.close.emit();
    }

    onLoadMore() {
        this.loadMore.emit();
    }

    async onVorgangClick(vorgangId: string) {
        this.loadingDetails = true;
        this.showDetails = true;
        this.cdr.markForCheck();

        try {
            const response = await fetch(`/api/v1/vorgaenge/${vorgangId}`);
            if (!response.ok) {
                throw new Error('Failed to load vorgang details');
            }
            this.selectedVorgang = await response.json();
        } catch (error) {
            console.error('Error loading vorgang details:', error);
            this.selectedVorgang = null;
        } finally {
            this.loadingDetails = false;
            this.cdr.markForCheck();
        }
    }

    onBackToList() {
        this.showDetails = false;
        this.selectedVorgang = null;
    }

    onDrucksacheClick(pdfUrl: string) {
        window.open(pdfUrl, '_blank');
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
