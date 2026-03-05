// src/server/routes/api/v1/vorgaenge/wahlperioden.get.ts
import { defineEventHandler, getQuery } from "h3";
import { db } from "../../../db/sqlite";

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const { typ } = query;

    if (!typ) {
        return { wahlperioden: [] };
    }

    try {
        const wahlperioden = db
            .prepare(
                `
        SELECT DISTINCT wahlperiode
        FROM vorgang
        WHERE vorgangstyp = ?
        ORDER BY wahlperiode DESC
      `
            )
            .all(typ) as Array<{ wahlperiode: number }>;

        return {
            wahlperioden: wahlperioden.map(w => w.wahlperiode),
        };
    } catch (err) {
        console.error('Error fetching wahlperioden:', err);
        return { wahlperioden: [] };
    }
});
