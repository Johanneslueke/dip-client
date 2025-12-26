export interface AktivitaetenStats {
    overview: {
        totalAktivitaeten: number;
        totalAktivitaetsarten: number;
        avgPerWahlperiode: number;
        controlPercentage: number;
        legislativePercentage: number;
    };
    byAktivitaetsart: Array<{
        art: string;
        count: number;
        percentage: number;
        category: string;
    }>;
    byWahlperiode: Array<{
        wp: number;
        total: number;
        control: number;
        legislative: number;
        other: number;
    }>;
    topCategories: Array<{
        category: string;
        count: number;
        percentage: number;
    }>;
}
