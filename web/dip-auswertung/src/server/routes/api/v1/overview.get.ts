// src/server/routes/api/v1/overview.get.ts
import { defineEventHandler } from "h3";
import { db } from "../../db/sqlite";

interface OverviewStats {
    totalVorgaenge: number;
    totalVorgangstypen: number;
    totalAktivitaeten: number;
    totalPlenarprotokolle: number;
    totalDrucksachen: number;
}

export default defineEventHandler(async (event) => {
    // Query total counts for all entity types
    const vorgaengeCount = db
        .prepare("SELECT COUNT(*) as count FROM vorgang")
        .get() as { count: number };

    const vorgangstypenCount = db
        .prepare("SELECT COUNT(DISTINCT vorgangstyp) as count FROM vorgang")
        .get() as { count: number };

    const aktivitaetenCount = db
        .prepare("SELECT COUNT(*) as count FROM aktivitaet")
        .get() as { count: number };

    const plenarprotokolleCount = db
        .prepare("SELECT COUNT(*) as count FROM plenarprotokoll")
        .get() as { count: number };

    const drucksachenCount = db
        .prepare("SELECT COUNT(*) as count FROM drucksache")
        .get() as { count: number };

    return {
        totalVorgaenge: vorgaengeCount.count,
        totalVorgangstypen: vorgangstypenCount.count,
        totalAktivitaeten: aktivitaetenCount.count,
        totalPlenarprotokolle: plenarprotokolleCount.count,
        totalDrucksachen: drucksachenCount.count,
    };
});
