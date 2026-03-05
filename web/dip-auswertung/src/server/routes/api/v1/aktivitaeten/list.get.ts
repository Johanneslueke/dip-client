// src/server/routes/api/v1/aktivitaeten/list.get.ts
import { defineEventHandler, getQuery } from "h3";
import { db } from "../../../db/sqlite";

export default defineEventHandler(async (event) => {
    const query = getQuery(event);

    const {
        kategorie,
        wahlperiode,
        aktivitaetsart,
        dateFrom,
        dateTo,
        sort = 'datum_desc',
        limit = 50,
        offset = 0
    } = query;

    // Build WHERE clause based on filters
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

    if (wahlperiode) {
        whereConditions.push(`wahlperiode = ${Number(wahlperiode)}`);
    }

    if (aktivitaetsart) {
        whereConditions.push(`aktivitaetsart = '${String(aktivitaetsart).replace(/'/g, "''")}'`);
    }

    if (dateFrom) {
        whereConditions.push(`datum >= '${String(dateFrom)}'`);
    }

    if (dateTo) {
        whereConditions.push(`datum <= '${String(dateTo)}'`);
    }

    const whereClause = whereConditions.join(' AND ');

    // Build ORDER BY clause
    let orderByClause = 'datum DESC, id DESC';
    if (sort === 'datum_asc') {
        orderByClause = 'datum ASC, id ASC';
    } else if (sort === 'aktivitaetsart_asc') {
        orderByClause = 'aktivitaetsart ASC, datum DESC';
    } else if (sort === 'aktivitaetsart_desc') {
        orderByClause = 'aktivitaetsart DESC, datum DESC';
    }

    // Get total count
    const countQuery = `
    SELECT COUNT(*) as total
    FROM aktivitaet
    WHERE ${whereClause}
  `;

    const countResult = db.prepare(countQuery).get() as { total: number };
    const total = countResult.total;

    // Get paginated data with category classification
    const dataQuery = `
    SELECT 
      id,
      titel,
      aktivitaetsart,
      datum,
      wahlperiode,
      typ,
      dokumentart,
      abstract,
      fundstelle_dokumentnummer,
      fundstelle_datum,
      fundstelle_pdf_url,
      CASE 
        WHEN aktivitaetsart LIKE '%Anfrage%' 
          OR aktivitaetsart LIKE '%Frage%'
          OR aktivitaetsart = 'Antwort'
        THEN 'Kontrolle'
        WHEN aktivitaetsart LIKE '%Gesetz%'
          OR aktivitaetsart = 'Gesetzentwurf'
        THEN 'Gesetzgebung'
        ELSE 'Sonstige'
      END as kategorie
    FROM aktivitaet
    WHERE ${whereClause}
    ORDER BY ${orderByClause}
    LIMIT ? OFFSET ?
  `;

    const data = db.prepare(dataQuery).all(Number(limit), Number(offset)) as Array<{
        id: string;
        titel: string;
        aktivitaetsart: string;
        datum: string;
        wahlperiode: number;
        typ: string;
        dokumentart: string;
        abstract: string | null;
        fundstelle_dokumentnummer: string;
        fundstelle_datum: string;
        fundstelle_pdf_url: string | null;
        kategorie: string;
    }>;

    return {
        data,
        total,
        limit: Number(limit),
        offset: Number(offset),
    };
});
