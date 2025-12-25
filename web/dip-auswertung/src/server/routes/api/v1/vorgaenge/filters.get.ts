// src/server/routes/api/vorgaenge/filters.get.ts
import { defineEventHandler, getQuery } from "h3";
import { db } from "../../../db/sqlite";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const { typ } = query;

  // Build base WHERE clause
  let whereClause = "1=1";
  const params: any[] = [];

  if (typ) {
    whereClause += " AND v.vorgangstyp = ?";
    params.push(typ);
  }

  // Get available initiatives
  const initiatives = db
    .prepare(
      `
      SELECT DISTINCT vi.initiative
      FROM vorgang_initiative vi
      INNER JOIN vorgang v ON vi.vorgang_id = v.id
      WHERE ${whereClause}
      ORDER BY vi.initiative
    `
    )
    .all(...params) as Array<{ initiative: string }>;

  // Get available sachgebiete
  const sachgebiete = db
    .prepare(
      `
      SELECT DISTINCT vs.sachgebiet
      FROM vorgang_sachgebiet vs
      INNER JOIN vorgang v ON vs.vorgang_id = v.id
      WHERE ${whereClause}
      ORDER BY vs.sachgebiet
    `
    )
    .all(...params) as Array<{ sachgebiet: string }>;

  // Get available beratungsstand values
  const beratungsstaende = db
    .prepare(
      `
      SELECT DISTINCT beratungsstand
      FROM vorgang v
      WHERE ${whereClause} AND beratungsstand IS NOT NULL
      ORDER BY beratungsstand
    `
    )
    .all(...params) as Array<{ beratungsstand: string }>;

  // Get date range
  const dateRange = db
    .prepare(
      `
      SELECT 
        MIN(datum) as minDatum,
        MAX(datum) as maxDatum
      FROM vorgang v
      WHERE ${whereClause} AND datum IS NOT NULL
    `
    )
    .get(...params) as { minDatum: string; maxDatum: string };

  return {
    initiatives: initiatives.map((i) => i.initiative),
    sachgebiete: sachgebiete.map((s) => s.sachgebiet),
    beratungsstaende: beratungsstaende.map((b) => b.beratungsstand),
    dateRange: dateRange,
  };
});
