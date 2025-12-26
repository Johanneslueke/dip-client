// src/server/routes/api/v1/vorgaenge/by-initiative.get.ts
import { defineEventHandler, getQuery } from "h3";
import { db } from "../../../db/sqlite";

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const initiative = query['initiative'] as string;
    const limit = Number(query['limit']) || 50;
    const offset = Number(query['offset']) || 0;

    if (!initiative) {
        throw new Error("Initiative parameter is required");
    }

    const whereConditions = [
        "v.vorgangstyp LIKE '%Gesetzgebung%'",
        "v.id IN (SELECT vorgang_id FROM vorgang_initiative WHERE initiative = ?)",
    ];
    const countParams: (string | number)[] = [initiative];
    const params: (string | number)[] = [initiative];

    // Optional filters
    const wahlperiode = query['wahlperiode'] ? Number(query['wahlperiode']) : null;
    const sachgebiet = query['sachgebiet'] as string | null;
    const beratungsstand = query['beratungsstand'] as string | null;
    const dateFrom = query['dateFrom'] as string | null;
    const dateTo = query['dateTo'] as string | null;
    const sort = (query['sort'] as string) || "datum_desc";

    if (wahlperiode) {
        whereConditions.push("v.wahlperiode = ?");
        countParams.push(wahlperiode);
        params.push(wahlperiode);
    }

    if (sachgebiet) {
        whereConditions.push("v.sachgebiet = ?");
        countParams.push(sachgebiet);
        params.push(sachgebiet);
    }

    if (beratungsstand) {
        whereConditions.push("v.beratungsstand = ?");
        countParams.push(beratungsstand);
        params.push(beratungsstand);
    }

    if (dateFrom) {
        whereConditions.push("v.datum >= ?");
        countParams.push(dateFrom);
        params.push(dateFrom);
    }

    if (dateTo) {
        whereConditions.push("v.datum <= ?");
        countParams.push(dateTo);
        params.push(dateTo);
    }

    const whereClause = whereConditions.join(" AND ");

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM vorgang v WHERE ${whereClause}`;
    const countResult = db.prepare(countQuery).get(...countParams) as {
        total: number;
    };

    // Determine sort
    let orderByClause = "v.datum DESC";
    if (sort === "datum_asc") orderByClause = "v.datum ASC";
    else if (sort === "titel_asc") orderByClause = "v.titel ASC";
    else if (sort === "titel_desc") orderByClause = "v.titel DESC";

    // Get data with drucksachen count
    const dataQuery = `
    SELECT 
      v.id,
      v.titel,
      v.vorgangstyp,
      v.datum,
      v.aktualisiert,
      v.wahlperiode,
      (SELECT COUNT(*) FROM drucksache_vorgangsbezug WHERE vorgang_id = v.id) as drucksachen_count
    FROM vorgang v
    WHERE ${whereClause}
    ORDER BY ${orderByClause}
    LIMIT ? OFFSET ?
  `;

    params.push(limit, offset);
    const data = db.prepare(dataQuery).all(...params);

    return {
        data,
        total: countResult.total,
        limit,
        offset,
    };
});
