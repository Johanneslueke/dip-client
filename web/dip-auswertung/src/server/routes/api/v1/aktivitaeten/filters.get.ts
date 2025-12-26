// src/server/routes/api/v1/aktivitaeten/filters.get.ts
import { defineEventHandler, getQuery } from "h3";
import { db } from "../../../db/sqlite";

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const { kategorie } = query;

    // Build WHERE clause based on category
    const whereConditions: string[] = ['1=1'];

    if (kategorie) {
        if (kategorie === 'Kontrolle') {
            whereConditions.push(`(
        aktivitaetsart LIKE '%Anfrage%' 
        OR aktivitaetsart LIKE '%Frage%'
        OR aktivitaetsart = 'Antwort'
      )`);
        } else if (kategorie === 'Gesetzgebung') {
            whereConditions.push(`(
        aktivitaetsart LIKE '%Gesetz%'
        OR aktivitaetsart = 'Gesetzentwurf'
      )`);
        } else if (kategorie === 'Sonstige') {
            whereConditions.push(`(
        aktivitaetsart NOT LIKE '%Anfrage%' 
        AND aktivitaetsart NOT LIKE '%Frage%'
        AND aktivitaetsart != 'Antwort'
        AND aktivitaetsart NOT LIKE '%Gesetz%'
        AND aktivitaetsart != 'Gesetzentwurf'
      )`);
        }
    }

    const whereClause = whereConditions.join(' AND ');

    // Get available wahlperioden
    const wahlperiodenQuery = `
    SELECT DISTINCT wahlperiode
    FROM aktivitaet
    WHERE ${whereClause}
    ORDER BY wahlperiode DESC
  `;
    const wahlperiodenResult = db.prepare(wahlperiodenQuery).all() as Array<{ wahlperiode: number }>;
    const wahlperioden = wahlperiodenResult.map(row => row.wahlperiode);

    // Get available aktivitaetsarten
    const aktivitaetsartenQuery = `
    SELECT DISTINCT aktivitaetsart
    FROM aktivitaet
    WHERE ${whereClause}
    ORDER BY aktivitaetsart ASC
  `;
    const aktivitaetsartenResult = db.prepare(aktivitaetsartenQuery).all() as Array<{ aktivitaetsart: string }>;
    const aktivitaetsarten = aktivitaetsartenResult.map(row => row.aktivitaetsart);

    // Get date range
    const dateRangeQuery = `
    SELECT 
      MIN(datum) as minDatum,
      MAX(datum) as maxDatum
    FROM aktivitaet
    WHERE ${whereClause}
  `;
    const dateRangeResult = db.prepare(dateRangeQuery).get() as { minDatum: string; maxDatum: string };

    return {
        wahlperioden,
        aktivitaetsarten,
        dateRange: dateRangeResult,
    };
});
