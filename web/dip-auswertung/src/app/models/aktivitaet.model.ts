export interface Aktivitaet {
    id: string;
    titel: string;
    aktivitaetsart: string;
    datum: string;
    wahlperiode: number;
    typ: string;
    dokumentart: string;
    abstract?: string;
    fundstelle_dokumentnummer: string;
    fundstelle_datum: string;
    fundstelle_pdf_url?: string;
    kategorie: string;
}
