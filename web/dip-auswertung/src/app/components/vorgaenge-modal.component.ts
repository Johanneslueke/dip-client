import { Component, Input, Output, EventEmitter, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Vorgang {
    id: string;
    titel: string;
    vorgangstyp: string;
    wahlperiode: number;
    datum: string;
    drucksachen_count: number;
}

interface VorgangDetails extends Vorgang {
    typ: string;
    abstract: string | null;
    aktualisiert: string;
    archiv: string | null;
    beratungsstand: string | null;
    gesta: string | null;
    kom: string | null;
    mitteilung: string | null;
    ratsdok: string | null;
    sek: string | null;
    initiatives: string[];
    sachgebiete: string[];
    deskriptoren: Array<{ name: string; typ: string }>;
    drucksachen: Array<{
        id: string;
        dokumentnummer: string;
        drucksachetyp: string;
        titel: string;
        datum: string;
        fundstelle_pdf_url: string | null;
        display_order: number;
    }>;
}

@Component({
    selector: 'app-vorgaenge-modal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './vorgaenge-modal.component.html',
    styleUrl: './vorgaenge-modal.component.css',
})
export class VorgaengeModalComponent {
    private cdr = inject(ChangeDetectorRef);
    
    @Input() show = false;
    @Input() selectedTyp = '';
    @Input() vorgaengeList: Vorgang[] = [];
    @Input() loading = false;
    @Input() totalVorgaenge = 0;

    @Output() close = new EventEmitter<void>();
    @Output() loadMore = new EventEmitter<void>();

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

    onDrucksacheClick(event: Event, pdfUrl: string | null) {
        event.stopPropagation();
        if (pdfUrl) {
            window.open(pdfUrl, '_blank');
        }
    }
}
