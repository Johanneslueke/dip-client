import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface AktivitaetDetails {
    id: string;
    titel: string;
    aktivitaetsart: string;
    typ: string;
    dokumentart: string;
    datum: string;
    aktualisiert: string;
    abstract: string | null;
    wahlperiode: number;
    fundstelle_dokumentnummer: string;
    fundstelle_datum: string;
    fundstelle_pdf_url: string | null;
    fundstelle_xml_url: string | null;
    kategorie: string;
    vorgaenge: Array<{
        id: string;
        titel: string;
        vorgangstyp: string;
        vorgangsposition: string;
    }>;
    drucksachen: Array<{
        id: string;
        drucksachetyp: string;
        dokumentnummer: string;
        datum: string;
        titel: string;
        fundstelle_pdf_url: string | null;
        vorgang_id: string;
    }>;
}

@Component({
    selector: 'app-aktivitaet-details',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './aktivitaet-details.component.html',
    styleUrl: './aktivitaet-details.component.css',
})
export class AktivitaetDetailsComponent {
    @Input() details: AktivitaetDetails | null = null;
    @Output() vorgangClick = new EventEmitter<string>();
    @Output() drucksacheClick = new EventEmitter<string>();

    onVorgangClick(vorgangId: string) {
        this.vorgangClick.emit(vorgangId);
    }

    onDrucksacheClick(event: Event, pdfUrl: string | null) {
        event.stopPropagation();
        if (pdfUrl) {
            this.drucksacheClick.emit(pdfUrl);
        }
    }
}
