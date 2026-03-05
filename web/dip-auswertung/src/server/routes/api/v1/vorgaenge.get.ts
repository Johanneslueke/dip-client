// src/server/routes/api/vorgaenge.get.ts
import { defineEventHandler, getQuery } from "h3";
import { db } from "../../db/sqlite";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);

  // If no query params, return statistics
  if (Object.keys(query).length === 0) {
    // Overview statistics
    const overview = db
      .prepare(
        `
        SELECT 
          COUNT(*) as totalVorgaenge,
          COUNT(DISTINCT vorgangstyp) as totalVorgangstypen,
          ROUND(COUNT(*) * 1.0 / COUNT(DISTINCT wahlperiode), 0) as avgPerWahlperiode
        FROM vorgang
      `
      )
      .get() as {
        totalVorgaenge: number;
        totalVorgangstypen: number;
        avgPerWahlperiode: number;
      };

    // Most common type
    const mostCommon = db
      .prepare(
        `
        SELECT 
          vorgangstyp as typ,
          COUNT(*) as count
        FROM vorgang
        GROUP BY vorgangstyp
        ORDER BY count DESC
        LIMIT 1
      `
      )
      .get() as {
        typ: string;
        count: number;
      };

    // By Vorgangstyp with categorization
    const byVorgangstyp = db
      .prepare(
        `
        SELECT 
          vorgangstyp as typ,
          COUNT(*) as count,
          ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM vorgang), 2) as percentage,
          CASE 
            WHEN vorgangstyp LIKE '%Frage%' OR vorgangstyp LIKE '%Anfrage%'
            THEN 'Fragen & Anfragen'
            WHEN vorgangstyp LIKE '%Gesetz%'
            THEN 'Gesetzgebung'
            WHEN vorgangstyp LIKE '%Antrag%'
            THEN 'Anträge'
            ELSE 'Sonstige'
          END as category
        FROM vorgang
        GROUP BY vorgangstyp
        ORDER BY count DESC
      `
      )
      .all() as Array<{
        typ: string;
        count: number;
        percentage: number;
        category: string;
      }>;

    // By Wahlperiode with categories
    const byWahlperiode = db
      .prepare(
        `
        SELECT 
          wahlperiode as wp,
          COUNT(*) as total,
          SUM(CASE WHEN vorgangstyp LIKE '%Gesetz%' THEN 1 ELSE 0 END) as gesetzgebung,
          SUM(CASE WHEN vorgangstyp LIKE '%Frage%' OR vorgangstyp LIKE '%Anfrage%' THEN 1 ELSE 0 END) as anfragen,
          SUM(CASE WHEN vorgangstyp LIKE '%Antrag%' THEN 1 ELSE 0 END) as antraege,
          SUM(CASE 
            WHEN vorgangstyp NOT LIKE '%Gesetz%' 
              AND vorgangstyp NOT LIKE '%Frage%' 
              AND vorgangstyp NOT LIKE '%Anfrage%'
              AND vorgangstyp NOT LIKE '%Antrag%'
            THEN 1 ELSE 0 END) as other
        FROM vorgang
        GROUP BY wahlperiode
        ORDER BY wahlperiode DESC
      `
      )
      .all() as Array<{
        wp: number;
        total: number;
        gesetzgebung: number;
        anfragen: number;
        antraege: number;
        other: number;
      }>;

    // Top 10 types
    const topTypes = byVorgangstyp.slice(0, 10);

    return {
      overview: {
        ...overview,
        mostCommonType: mostCommon.typ,
        mostCommonCount: mostCommon.count,
      },
      byVorgangstyp,
      byWahlperiode,
      topTypes,
    };
  }

  // Otherwise return paginated list
  const {
    wahlperiode,
    typ,
    initiative,
    sachgebiet,
    beratungsstand,
    dateFrom,
    dateTo,
    hasDrucksachen,
    sort = 'datum_desc',
    limit = 200,
    offset = 0
  } = query;

  // Build WHERE clause
  let whereConditions = ['1=1'];
  const countParams: any[] = [];
  const params: any[] = [];

  if (wahlperiode) {
    whereConditions.push('v.wahlperiode = ?');
    countParams.push(wahlperiode);
    params.push(wahlperiode);
  }

  if (typ) {
    whereConditions.push('v.vorgangstyp = ?');
    countParams.push(typ);
    params.push(typ);
  }

  if (initiative) {
    whereConditions.push('v.id IN (SELECT vorgang_id FROM vorgang_initiative WHERE initiative = ?)');
    countParams.push(initiative);
    params.push(initiative);
  }

  if (sachgebiet) {
    whereConditions.push('v.id IN (SELECT vorgang_id FROM vorgang_sachgebiet WHERE sachgebiet = ?)');
    countParams.push(sachgebiet);
    params.push(sachgebiet);
  }

  if (beratungsstand) {
    whereConditions.push('v.beratungsstand = ?');
    countParams.push(beratungsstand);
    params.push(beratungsstand);
  }

  if (dateFrom) {
    whereConditions.push('v.datum >= ?');
    countParams.push(dateFrom);
    params.push(dateFrom);
  }

  if (dateTo) {
    whereConditions.push('v.datum <= ?');
    countParams.push(dateTo);
    params.push(dateTo);
  }

  if (hasDrucksachen === 'true') {
    whereConditions.push('(SELECT COUNT(*) FROM drucksache_vorgangsbezug dv WHERE dv.vorgang_id = v.id) > 0');
  } else if (hasDrucksachen === 'false') {
    whereConditions.push('(SELECT COUNT(*) FROM drucksache_vorgangsbezug dv WHERE dv.vorgang_id = v.id) = 0');
  }

  const whereClause = whereConditions.join(' AND ');

  // First get the total count
  const countSql = `SELECT COUNT(*) as total FROM vorgang v WHERE ${whereClause}`;
  const totalResult = db.prepare(countSql).get(...countParams) as { total: number };
  const total = totalResult.total;

  // Determine sort order
  let orderBy = 'v.datum DESC';
  switch (sort) {
    case 'datum_asc':
      orderBy = 'v.datum ASC';
      break;
    case 'datum_desc':
      orderBy = 'v.datum DESC';
      break;
    case 'updated_desc':
      orderBy = 'v.aktualisiert DESC';
      break;
    case 'updated_asc':
      orderBy = 'v.aktualisiert ASC';
      break;
  }

  // Then get the paginated data
  const sql = `
    SELECT 
      v.id, 
      v.titel, 
      v.vorgangstyp, 
      v.wahlperiode, 
      v.datum,
      (SELECT COUNT(*) FROM drucksache_vorgangsbezug dv WHERE dv.vorgang_id = v.id) as drucksachen_count
    FROM vorgang v
    WHERE ${whereClause}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `;

  params.push(limit, offset);

  const stmt = db.prepare(sql);
  const results = stmt.all(...params);

  return {
    data: results,
    total: total,
    limit: Number(limit),
    offset: Number(offset),
  };
});