// src/server/routes/api/v1/statistics.get.ts
import { defineEventHandler } from "h3";
import { db } from "../../db/sqlite";

interface StatisticsResponse {
    overview: {
        totalVorgaenge: number;
        totalGesetze: number;
        successRate: number;
    };
    byWahlperiode: Array<{
        wp: number;
        total: number;
        enacted: number;
        successRate: number;
        fastTrack: number;
        normal: number;
        slow: number;
    }>;
    byVorgangstyp: Array<{
        typ: string;
        count: number;
        percentage: number;
    }>;
}

export default defineEventHandler(async (event) => {
    // Overview Statistics
    const overview = db
        .prepare(
            `
    SELECT 
      COUNT(*) as totalVorgaenge,
      COUNT(DISTINCT CASE 
        WHEN EXISTS (SELECT 1 FROM verkuendung WHERE vorgang_id = vorgang.id) 
        THEN id END) as totalGesetze,
      ROUND(100.0 * COUNT(DISTINCT CASE 
        WHEN EXISTS (SELECT 1 FROM verkuendung WHERE vorgang_id = vorgang.id) 
        THEN id END) / COUNT(*), 1) as successRate
    FROM vorgang
    WHERE vorgangstyp LIKE '%Gesetzgebung%'
  `
        )
        .get() as {
            totalVorgaenge: number;
            totalGesetze: number;
            successRate: number;
        };

    // By Wahlperiode with speed distribution
    const byWahlperiode = db
        .prepare(
            `
    WITH all_wahlperioden AS (
      SELECT DISTINCT wahlperiode 
      FROM vorgang 
      WHERE vorgangstyp LIKE '%Gesetzgebung%'
    ),
    gesetz_duration AS (
      SELECT 
        v.id,
        v.wahlperiode,
        CAST((JULIANDAY(SUBSTR(MIN(vk.verkuendungsdatum), 1, 10)) - JULIANDAY(MIN(a.datum))) AS INTEGER) as days_to_enactment
      FROM vorgang v
      INNER JOIN verkuendung vk ON vk.vorgang_id = v.id
      INNER JOIN aktivitaet_vorgangsbezug av ON av.vorgang_id = v.id
      INNER JOIN aktivitaet a ON av.aktivitaet_id = a.id
      WHERE v.vorgangstyp LIKE '%Gesetzgebung%'
      GROUP BY v.id, v.wahlperiode
    )
    SELECT 
      aw.wahlperiode as wp,
      (SELECT COUNT(*) FROM vorgang WHERE vorgangstyp LIKE '%Gesetzgebung%' AND wahlperiode = aw.wahlperiode) as total,
      COALESCE(COUNT(gd.id), 0) as enacted,
      COALESCE(ROUND(100.0 * COUNT(gd.id) / (SELECT COUNT(*) FROM vorgang WHERE vorgangstyp LIKE '%Gesetzgebung%' AND wahlperiode = aw.wahlperiode), 1), 0) as successRate,
      COALESCE(SUM(CASE WHEN gd.days_to_enactment <= 30 THEN 1 ELSE 0 END), 0) as fastTrack,
      COALESCE(SUM(CASE WHEN gd.days_to_enactment > 30 AND gd.days_to_enactment <= 180 THEN 1 ELSE 0 END), 0) as normal,
      COALESCE(SUM(CASE WHEN gd.days_to_enactment > 180 THEN 1 ELSE 0 END), 0) as slow
    FROM all_wahlperioden aw
    LEFT JOIN gesetz_duration gd ON gd.wahlperiode = aw.wahlperiode
    GROUP BY aw.wahlperiode
    ORDER BY aw.wahlperiode DESC
  `
        )
        .all() as Array<{
            wp: number;
            total: number;
            enacted: number;
            successRate: number;
            fastTrack: number;
            normal: number;
            slow: number;
        }>;

    // By Vorgangstyp
    const byVorgangstyp = db
        .prepare(
            `
    SELECT 
      vorgangstyp as typ,
      COUNT(*) as count,
      ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM vorgang), 2) as percentage
    FROM vorgang
    GROUP BY vorgangstyp
    ORDER BY count DESC
    LIMIT 20
  `
        )
        .all() as Array<{
            typ: string;
            count: number;
            percentage: number;
        }>;

    return {
        overview,
        byWahlperiode,
        byVorgangstyp,
    };
});
