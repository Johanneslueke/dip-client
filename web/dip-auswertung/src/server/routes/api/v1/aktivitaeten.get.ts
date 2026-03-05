// src/server/routes/api/v1/aktivitaeten.get.ts
import { defineEventHandler } from "h3";
import { db } from "../../db/sqlite";

export default defineEventHandler(async (event) => {
    // Overview statistics
    const overview = db
        .prepare(
            `
    SELECT 
      COUNT(*) as totalAktivitaeten,
      COUNT(DISTINCT aktivitaetsart) as totalAktivitaetsarten,
      ROUND(COUNT(*) * 1.0 / COUNT(DISTINCT wahlperiode), 0) as avgPerWahlperiode,
      ROUND(100.0 * SUM(CASE 
        WHEN aktivitaetsart LIKE '%Anfrage%' 
          OR aktivitaetsart LIKE '%Frage%'
          OR aktivitaetsart = 'Antwort'
        THEN 1 ELSE 0 END) / COUNT(*), 1) as controlPercentage,
      ROUND(100.0 * SUM(CASE 
        WHEN aktivitaetsart LIKE '%Gesetz%'
          OR aktivitaetsart = 'Gesetzentwurf'
        THEN 1 ELSE 0 END) / COUNT(*), 1) as legislativePercentage
    FROM aktivitaet
  `
        )
        .get() as {
            totalAktivitaeten: number;
            totalAktivitaetsarten: number;
            avgPerWahlperiode: number;
            controlPercentage: number;
            legislativePercentage: number;
        };

    // By Aktivitaetsart
    const byAktivitaetsart = db
        .prepare(
            `
    SELECT 
      aktivitaetsart as art,
      COUNT(*) as count,
      ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM aktivitaet), 2) as percentage,
      CASE 
        WHEN aktivitaetsart LIKE '%Anfrage%' 
          OR aktivitaetsart LIKE '%Frage%'
          OR aktivitaetsart = 'Antwort'
        THEN 'Kontrolle'
        WHEN aktivitaetsart LIKE '%Gesetz%'
          OR aktivitaetsart = 'Gesetzentwurf'
        THEN 'Gesetzgebung'
        ELSE 'Sonstige'
      END as category
    FROM aktivitaet
    GROUP BY aktivitaetsart
    ORDER BY count DESC
    LIMIT 50
  `
        )
        .all() as Array<{
            art: string;
            count: number;
            percentage: number;
            category: string;
        }>;

    // By Wahlperiode
    const byWahlperiode = db
        .prepare(
            `
    SELECT 
      wahlperiode as wp,
      COUNT(*) as total,
      SUM(CASE 
        WHEN aktivitaetsart LIKE '%Anfrage%' 
          OR aktivitaetsart LIKE '%Frage%'
          OR aktivitaetsart = 'Antwort'
        THEN 1 ELSE 0 END) as control,
      SUM(CASE 
        WHEN aktivitaetsart LIKE '%Gesetz%'
          OR aktivitaetsart = 'Gesetzentwurf'
        THEN 1 ELSE 0 END) as legislative,
      SUM(CASE 
        WHEN aktivitaetsart NOT LIKE '%Anfrage%' 
          AND aktivitaetsart NOT LIKE '%Frage%'
          AND aktivitaetsart != 'Antwort'
          AND aktivitaetsart NOT LIKE '%Gesetz%'
          AND aktivitaetsart != 'Gesetzentwurf'
        THEN 1 ELSE 0 END) as other
    FROM aktivitaet
    GROUP BY wahlperiode
    ORDER BY wahlperiode DESC
  `
        )
        .all() as Array<{
            wp: number;
            total: number;
            control: number;
            legislative: number;
            other: number;
        }>;

    // Top Categories
    const topCategories = db
        .prepare(
            `
    SELECT 
      CASE 
        WHEN aktivitaetsart LIKE '%Anfrage%' 
          OR aktivitaetsart LIKE '%Frage%'
          OR aktivitaetsart = 'Antwort'
        THEN 'Kontrolle'
        WHEN aktivitaetsart LIKE '%Gesetz%'
          OR aktivitaetsart = 'Gesetzentwurf'
        THEN 'Gesetzgebung'
        ELSE 'Sonstige'
      END as category,
      COUNT(*) as count,
      ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM aktivitaet), 1) as percentage
    FROM aktivitaet
    GROUP BY category
    ORDER BY count DESC
  `
        )
        .all() as Array<{
            category: string;
            count: number;
            percentage: number;
        }>;

    return {
        overview,
        byAktivitaetsart,
        byWahlperiode,
        topCategories,
    };
});
