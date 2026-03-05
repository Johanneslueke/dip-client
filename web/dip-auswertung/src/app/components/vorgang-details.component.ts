import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface VorgangDetails {
    id: string;
    titel: string;
    vorgangstyp: string;
    wahlperiode: number;
    datum: string;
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
    selector: 'app-vorgang-details',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './vorgang-details.component.html',
    styleUrl: './vorgang-details.component.css',
})
export class VorgangDetailsComponent {
    @Input() vorgang: VorgangDetails | null = null;
    @Input() loading = false;

    @Output() drucksacheClick = new EventEmitter<string>();

    onDrucksacheClick(event: Event, pdfUrl: string | null) {
        event.stopPropagation();
        if (pdfUrl) {
            this.drucksacheClick.emit(pdfUrl);
        }
    }
}
