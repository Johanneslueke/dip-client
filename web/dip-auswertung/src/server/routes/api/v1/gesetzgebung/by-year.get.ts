// src/server/routes/api/v1/gesetzgebung/by-year.get.ts
import { defineEventHandler, getQuery } from "h3";
import { db } from "../../../db/sqlite";

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const wahlperiode = query['wahlperiode'] ? parseInt(query['wahlperiode'] as string) : null;

    let whereCondition = "v.vorgangstyp LIKE '%Gesetzgebung%'";
    const params: (string | number)[] = [];

    if (wahlperiode !== null) {
        whereCondition += " AND v.wahlperiode = ?";
        // Need to add the parameter twice because whereCondition is used in two CTEs
        params.push(wahlperiode);
        params.push(wahlperiode);
    }

    const byYear = db
        .prepare(
            `
    WITH gesetz_duration AS (
      SELECT 
        v.id,
        strftime('%Y', MIN(a.datum)) as year,
        CAST((JULIANDAY(SUBSTR(MIN(vk.verkuendungsdatum), 1, 10)) - JULIANDAY(MIN(a.datum))) AS INTEGER) as days_to_enactment
      FROM vorgang v
      INNER JOIN verkuendung vk ON vk.vorgang_id = v.id
      INNER JOIN aktivitaet_vorgangsbezug av ON av.vorgang_id = v.id
      INNER JOIN aktivitaet a ON av.aktivitaet_id = a.id
      WHERE ${whereCondition}
        AND a.datum IS NOT NULL
      GROUP BY v.id
    ),
    all_years AS (
      SELECT DISTINCT strftime('%Y', a.datum) as year
      FROM vorgang v
      INNER JOIN aktivitaet_vorgangsbezug av ON av.vorgang_id = v.id
      INNER JOIN aktivitaet a ON av.aktivitaet_id = a.id
      WHERE ${whereCondition}
        AND a.datum IS NOT NULL
    )
    SELECT 
      CAST(ay.year AS INTEGER) as year,
      COALESCE(COUNT(DISTINCT gd.id), 0) as total,
      COALESCE(SUM(CASE WHEN gd.days_to_enactment <= 30 THEN 1 ELSE 0 END), 0) as fastTrack,
      COALESCE(SUM(CASE WHEN gd.days_to_enactment > 30 AND gd.days_to_enactment <= 180 THEN 1 ELSE 0 END), 0) as normal,
      COALESCE(SUM(CASE WHEN gd.days_to_enactment > 180 THEN 1 ELSE 0 END), 0) as slow
    FROM all_years ay
    LEFT JOIN gesetz_duration gd ON gd.year = ay.year
    GROUP BY ay.year
    ORDER BY ay.year ASC
  `
        )
        .all(...params) as Array<{
            year: number;
            total: number;
            fastTrack: number;
            normal: number;
            slow: number;
        }>;

    return {
        data: byYear,
        wahlperiode: wahlperiode,
    };
});
