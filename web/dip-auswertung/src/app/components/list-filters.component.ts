import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-list-filters',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './list-filters.component.html',
    styleUrl: './list-filters.component.css',
})
export class ListFiltersComponent {
    @Input() availableWahlperioden: number[] = [];
    @Input() filterWahlperiode: number | null = null;

    @Input() availableInitiatives: string[] = [];
    @Input() filterInitiative: string | null = null;

    @Input() availableSachgebiete: string[] = [];
    @Input() filterSachgebiet: string | null = null;

    @Input() availableBeratungsstaende: string[] = [];
    @Input() filterBeratungsstand: string | null = null;

    @Input() availableAktivitaetsarten: string[] = [];
    @Input() filterAktivitaetsart: string | null = null;

    @Input() dateRange: { minDatum: string; maxDatum: string } | null = null;
    @Input() filterDateFrom: string | null = null;
    @Input() filterDateTo: string | null = null;

    @Input() filterHasDrucksachen: string | null = null;
    @Input() filterSort: string = 'datum_desc';

    @Output() wahlperiodeChange = new EventEmitter<number | null>();
    @Output() initiativeChange = new EventEmitter<string | null>();
    @Output() sachgebietChange = new EventEmitter<string | null>();
    @Output() beratungsstandChange = new EventEmitter<string | null>();
    @Output() aktivitaetsartChange = new EventEmitter<string | null>();
    @Output() dateChange = new EventEmitter<{ dateFrom: string | null; dateTo: string | null }>();
    @Output() drucksachenChange = new EventEmitter<string | null>();
    @Output() sortChange = new EventEmitter<string>();
    @Output() reset = new EventEmitter<void>();

    onWahlperiodeChange(event: Event) {
        const select = event.target as HTMLSelectElement;
        const value = select.value ? Number(select.value) : null;
        this.wahlperiodeChange.emit(value);
    }

    onInitiativeChange(event: Event) {
        const select = event.target as HTMLSelectElement;
        this.initiativeChange.emit(select.value || null);
    }

    onSachgebietChange(event: Event) {
        const select = event.target as HTMLSelectElement;
        this.sachgebietChange.emit(select.value || null);
    }

    onBeratungsstandChange(event: Event) {
        const select = event.target as HTMLSelectElement;
        this.beratungsstandChange.emit(select.value || null);
    }

    onAktivitaetsartChange(event: Event) {
        const select = event.target as HTMLSelectElement;
        this.aktivitaetsartChange.emit(select.value || null);
    }

    onDateFromChange(event: Event) {
        const input = event.target as HTMLInputElement;
        this.dateChange.emit({
            dateFrom: input.value || null,
            dateTo: this.filterDateTo
        });
    }

    onDateToChange(event: Event) {
        const input = event.target as HTMLInputElement;
        this.dateChange.emit({
            dateFrom: this.filterDateFrom,
            dateTo: input.value || null
        });
    }

    onDrucksachenChange(event: Event) {
        const select = event.target as HTMLSelectElement;
        this.drucksachenChange.emit(select.value || null);
    }

    onSortChange(event: Event) {
        const select = event.target as HTMLSelectElement;
        this.sortChange.emit(select.value);
    }

    onReset() {
        this.reset.emit();
    }
}
