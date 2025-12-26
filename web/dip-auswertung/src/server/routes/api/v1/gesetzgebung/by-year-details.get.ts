// src/server/routes/api/v1/gesetzgebung/by-year-details.get.ts
import { defineEventHandler, getQuery } from "h3";
import { db } from "../../../db/sqlite";

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const year = query['year'] ? parseInt(query['year'] as string) : null;
    const wahlperiode = query['wahlperiode'] ? parseInt(query['wahlperiode'] as string) : null;
    const limit = query['limit'] ? parseInt(query['limit'] as string) : 50;
    const offset = query['offset'] ? parseInt(query['offset'] as string) : 0;
    const sort = (query['sort'] as string) || "datum_desc";

    if (!year) {
        throw new Error('Year parameter is required');
    }

    const whereConditions: string[] = ["v.vorgangstyp LIKE '%Gesetzgebung%'"];
    const params: (string | number)[] = [];

    if (wahlperiode) {
        whereConditions.push("v.wahlperiode = ?");
        params.push(wahlperiode);
    }

    // Add year filter using CTE for better performance
    whereConditions.push("v.id IN (SELECT vorgang_id FROM first_activity_years WHERE year = ?)");
    params.push(year.toString());

    const whereClause = whereConditions.join(' AND ');

    // Determine sort order
    let orderByClause = "v.datum DESC";
    if (sort === "datum_asc") orderByClause = "v.datum ASC";
    else if (sort === "titel_asc") orderByClause = "v.titel ASC";
    else if (sort === "titel_desc") orderByClause = "v.titel DESC";

    // Use CTE to pre-calculate first activity year for each vorgang (much faster than correlated subquery)
    const dataParams = [...params, limit, offset];
    const dataQuery = `
        WITH first_activity_years AS (
            SELECT 
                av.vorgang_id,
                strftime('%Y', MIN(a.datum)) as year
            FROM aktivitaet_vorgangsbezug av
            INNER JOIN aktivitaet a ON a.id = av.aktivitaet_id
            WHERE a.datum IS NOT NULL
            GROUP BY av.vorgang_id
        )
        SELECT 
            v.id,
            v.titel,
            v.vorgangstyp,
            v.wahlperiode,
            v.datum,
            v.beratungsstand,
            (SELECT GROUP_CONCAT(initiative, '; ') 
             FROM vorgang_initiative vi
             WHERE vi.vorgang_id = v.id) as urheber,
            (SELECT COUNT(*) FROM drucksache_vorgangsbezug WHERE vorgang_id = v.id) as drucksachen_count,
            (SELECT COUNT(*) FROM aktivitaet_vorgangsbezug WHERE vorgang_id = v.id) as aktivitaeten_count
        FROM vorgang v
        WHERE ${whereClause}
        ORDER BY ${orderByClause}
        LIMIT ? OFFSET ?
    `;

    const vorgaenge = db.prepare(dataQuery).all(...dataParams);

    // Get total count using the same CTE
    const countParams = [...params.slice(0, -1)]; // Remove year param, will be added again
    const countQuery = `
        WITH first_activity_years AS (
            SELECT 
                av.vorgang_id,
                strftime('%Y', MIN(a.datum)) as year
            FROM aktivitaet_vorgangsbezug av
            INNER JOIN aktivitaet a ON a.id = av.aktivitaet_id
            WHERE a.datum IS NOT NULL
            GROUP BY av.vorgang_id
        )
        SELECT COUNT(DISTINCT v.id) as total
        FROM vorgang v
        WHERE ${whereClause}
    `;
    const countResult = db.prepare(countQuery).get(...params) as { total: number };

    return {
        data: vorgaenge,
        total: countResult.total,
        limit,
        offset,
        year,
        wahlperiode,
    };
});
