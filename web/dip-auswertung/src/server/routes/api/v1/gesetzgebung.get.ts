// src/server/routes/api/v1/gesetzgebung.get.ts
import { defineEventHandler } from "h3";
import { db } from "../../db/sqlite";

export default defineEventHandler(async (event) => {
    // Overview statistics
    const overview = db
        .prepare(
            `
    WITH gesetz_duration AS (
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
      (SELECT COUNT(*) FROM vorgang WHERE vorgangstyp LIKE '%Gesetzgebung%') as totalVorgaenge,
      COUNT(*) as enactedLaws,
      ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM vorgang WHERE vorgangstyp LIKE '%Gesetzgebung%'), 1) as successRate,
      ROUND(AVG(days_to_enactment), 0) as avgDuration
    FROM gesetz_duration
  `
        )
        .get() as {
            totalVorgaenge: number;
            enactedLaws: number;
            successRate: number;
            avgDuration: number;
        };

    // By Wahlperiode with speed distribution
    const byWahlperiode = db
        .prepare(
            `
    WITH all_wahlperioden AS (
      SELECT DISTINCT wahlperiode FROM vorgang WHERE vorgangstyp LIKE '%Gesetzgebung%'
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
      COALESCE(COUNT(DISTINCT gd.id), 0) as enacted,
      COALESCE(ROUND(100.0 * COUNT(DISTINCT gd.id) / (SELECT COUNT(*) FROM vorgang WHERE vorgangstyp LIKE '%Gesetzgebung%' AND wahlperiode = aw.wahlperiode), 1), 0) as successRate,
      COALESCE(ROUND(AVG(gd.days_to_enactment), 0), 0) as avgDuration,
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
            avgDuration: number;
            fastTrack: number;
            normal: number;
            slow: number;
        }>;

    // Speed distribution summary
    const speedDistribution = db
        .prepare(
            `
    WITH gesetz_duration AS (
      SELECT 
        v.id,
        CAST((JULIANDAY(SUBSTR(MIN(vk.verkuendungsdatum), 1, 10)) - JULIANDAY(MIN(a.datum))) AS INTEGER) as days_to_enactment
      FROM vorgang v
      INNER JOIN verkuendung vk ON vk.vorgang_id = v.id
      INNER JOIN aktivitaet_vorgangsbezug av ON av.vorgang_id = v.id
      INNER JOIN aktivitaet a ON av.aktivitaet_id = a.id
      WHERE v.vorgangstyp LIKE '%Gesetzgebung%'
      GROUP BY v.id
    )
    SELECT 
      SUM(CASE WHEN days_to_enactment <= 30 THEN 1 ELSE 0 END) as fastTrack,
      SUM(CASE WHEN days_to_enactment > 30 AND days_to_enactment <= 180 THEN 1 ELSE 0 END) as normal,
      SUM(CASE WHEN days_to_enactment > 180 THEN 1 ELSE 0 END) as slow,
      COUNT(*) as total
    FROM gesetz_duration
  `
        )
        .get() as {
            fastTrack: number;
            normal: number;
            slow: number;
            total: number;
        };

    const speedWithPercentages = {
        fastTrack: speedDistribution.fastTrack,
        normal: speedDistribution.normal,
        slow: speedDistribution.slow,
        fastTrackPercent: Math.round(
            (speedDistribution.fastTrack / speedDistribution.total) * 1000
        ) / 10,
        normalPercent: Math.round(
            (speedDistribution.normal / speedDistribution.total) * 1000
        ) / 10,
        slowPercent: Math.round(
            (speedDistribution.slow / speedDistribution.total) * 1000
        ) / 10,
    };

    // Top initiators
    const topInitiators = db
        .prepare(
            `
    WITH initiator_stats AS (
      SELECT 
        vi.initiative as initiator,
        v.id as vorgang_id,
        CASE WHEN vk.id IS NOT NULL THEN 1 ELSE 0 END as is_enacted
      FROM vorgang v
      INNER JOIN vorgang_initiative vi ON vi.vorgang_id = v.id
      LEFT JOIN verkuendung vk ON vk.vorgang_id = v.id
      WHERE v.vorgangstyp LIKE '%Gesetzgebung%'
        AND vi.initiative IS NOT NULL
        AND vi.initiative != ''
    )
    SELECT 
      initiator,
      COUNT(DISTINCT vorgang_id) as count,
      COUNT(DISTINCT CASE WHEN is_enacted = 1 THEN vorgang_id END) as enacted,
      ROUND(100.0 * COUNT(DISTINCT CASE WHEN is_enacted = 1 THEN vorgang_id END) / COUNT(DISTINCT vorgang_id), 1) as successRate
    FROM initiator_stats
    GROUP BY initiator
    HAVING count >= 10
    ORDER BY count DESC
    LIMIT 5
  `
        )
        .all() as Array<{
            initiator: string;
            count: number;
            enacted: number;
            successRate: number;
        }>;

    // Top initiators
    const allInitiators = db
        .prepare(
            `
    WITH initiator_stats AS (
      SELECT 
        vi.initiative as initiator,
        v.id as vorgang_id,
        CASE WHEN vk.id IS NOT NULL THEN 1 ELSE 0 END as is_enacted
      FROM vorgang v
      INNER JOIN vorgang_initiative vi ON vi.vorgang_id = v.id
      LEFT JOIN verkuendung vk ON vk.vorgang_id = v.id
      WHERE v.vorgangstyp LIKE '%Gesetzgebung%'
        AND vi.initiative IS NOT NULL
        AND vi.initiative != ''
    )
    SELECT 
      initiator,
      COUNT(DISTINCT vorgang_id) as count,
      COUNT(DISTINCT CASE WHEN is_enacted = 1 THEN vorgang_id END) as enacted,
      ROUND(100.0 * COUNT(DISTINCT CASE WHEN is_enacted = 1 THEN vorgang_id END) / COUNT(DISTINCT vorgang_id), 1) as successRate
    FROM initiator_stats
    GROUP BY initiator
    HAVING count >= 10
    ORDER BY count DESC 
  `
        )
        .all() as Array<{
            initiator: string;
            count: number;
            enacted: number;
            successRate: number;
        }>;

    return {
        overview,
        byWahlperiode,
        speedDistribution: speedWithPercentages,
        topInitiators,
        allInitiators,
    };
});
