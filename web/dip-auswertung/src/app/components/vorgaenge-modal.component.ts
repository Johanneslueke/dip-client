import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Vorgang {
    id: string;
    titel: string;
    vorgangstyp: string;
    wahlperiode: number;
    datum: string;
}

@Component({
    selector: 'app-vorgaenge-modal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './vorgaenge-modal.component.html',
    styleUrl: './vorgaenge-modal.component.css',
})
export class VorgaengeModalComponent {
    @Input() show = false;
    @Input() selectedTyp = '';
    @Input() vorgaengeList: Vorgang[] = [];
    @Input() loading = false;
    @Input() totalVorgaenge = 0;

    @Output() close = new EventEmitter<void>();
    @Output() loadMore = new EventEmitter<void>();

    onClose() {
        this.close.emit();
    }

    onLoadMore() {
        this.loadMore.emit();
    }
}
