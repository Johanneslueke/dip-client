// src/server/routes/api/v1/insights.get.ts
import { defineEventHandler } from "h3";
import { db } from "../../db/sqlite";

interface InsightsResponse {
    fastTrackPercentage: number;
    fastTrackCount: number;
    totalLegislativeCount: number;
    controlPercentage: number;
    legislativePercentage: number;
    controlCount: number;
    legislativeCount: number;
    totalActivities: number;
    slowLawsCount: number;
    slowLawsPercentage: number;
}

export default defineEventHandler(async (event) => {
    // Fast-track legislation analysis (WP 18-21, ≤30 days)
    const fastTrackQuery = db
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
        AND v.wahlperiode BETWEEN 18 AND 21
      GROUP BY v.id, v.wahlperiode
    )
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN days_to_enactment <= 30 THEN 1 ELSE 0 END) as fast_track,
      SUM(CASE WHEN days_to_enactment > 180 THEN 1 ELSE 0 END) as slow
    FROM gesetz_duration
  `
        )
        .get() as { total: number; fast_track: number; slow: number };

    const fastTrackPercentage = fastTrackQuery.total > 0
        ? Math.round((fastTrackQuery.fast_track / fastTrackQuery.total) * 1000) / 10
        : 0;

    const slowLawsPercentage = fastTrackQuery.total > 0
        ? Math.round((fastTrackQuery.slow / fastTrackQuery.total) * 1000) / 10
        : 0;

    // Control vs Legislative activity analysis
    const activityAnalysis = db
        .prepare(
            `
    SELECT 
      COUNT(*) as total_activities,
      SUM(CASE 
        WHEN aktivitaetsart LIKE '%Anfrage%' 
          OR aktivitaetsart LIKE '%Frage%'
          OR aktivitaetsart = 'Antwort'
        THEN 1 ELSE 0 END) as control_activities,
      SUM(CASE 
        WHEN aktivitaetsart LIKE '%Gesetz%'
          OR aktivitaetsart = 'Gesetzentwurf'
        THEN 1 ELSE 0 END) as legislative_activities
    FROM aktivitaet
  `
        )
        .get() as {
            total_activities: number;
            control_activities: number;
            legislative_activities: number;
        };

    const controlPercentage = activityAnalysis.total_activities > 0
        ? Math.round((activityAnalysis.control_activities / activityAnalysis.total_activities) * 1000) / 10
        : 0;

    const legislativePercentage = activityAnalysis.total_activities > 0
        ? Math.round((activityAnalysis.legislative_activities / activityAnalysis.total_activities) * 1000) / 10
        : 0;

    return {
        fastTrackPercentage,
        fastTrackCount: fastTrackQuery.fast_track,
        totalLegislativeCount: fastTrackQuery.total,
        controlPercentage,
        legislativePercentage,
        controlCount: activityAnalysis.control_activities,
        legislativeCount: activityAnalysis.legislative_activities,
        totalActivities: activityAnalysis.total_activities,
        slowLawsCount: fastTrackQuery.slow,
        slowLawsPercentage,
    };
});
