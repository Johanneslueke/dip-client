-- ============================================================================
-- SQL QUERIES FOR LAW MAKING STATISTICS ANALYSIS
-- Database: dip.clean.db (German Bundestag DIP Database)
-- Analysis Period: Wahlperioden 7-21 (1972-2025)
-- Generated: December 2025
-- ============================================================================

-- ============================================================================
-- SECTION 1: LEGISLATIVE OUTPUT BY WAHLPERIODE
-- ============================================================================

-- 1.1 Total procedures and success rates by Wahlperiode
SELECT 
    wahlperiode AS WP,
    COUNT(*) AS total_procedures,
    SUM(CASE WHEN EXISTS (
        SELECT 1 FROM verkuendung v WHERE v.vorgang_id = vorgang.id
    ) THEN 1 ELSE 0 END) AS laws_enacted,
    ROUND(
        100.0 * SUM(CASE WHEN EXISTS (
            SELECT 1 FROM verkuendung v WHERE v.vorgang_id = vorgang.id
        ) THEN 1 ELSE 0 END) / COUNT(*),
        1
    ) AS success_rate_pct
FROM vorgang
WHERE vorgangstyp LIKE '%Gesetzgebung%'
GROUP BY wahlperiode
ORDER BY wahlperiode DESC;

-- 1.2 Laws enacted per year (temporal trends)
SELECT 
    CAST(SUBSTR(v.datum, 1, 4) AS INTEGER) AS year,
    COUNT(DISTINCT vk.vorgang_id) AS laws_enacted
FROM verkuendung vk
JOIN vorgang v ON vk.vorgang_id = v.id
WHERE v.vorgangstyp LIKE '%Gesetzgebung%'
GROUP BY year
ORDER BY year DESC;

-- ============================================================================
-- SECTION 2: LEGISLATIVE INITIATIVE ANALYSIS
-- ============================================================================

-- 2.1 Success rates by initiative source (≥10 laws)
WITH initiative_stats AS (
    SELECT 
        vi.urheber,
        COUNT(DISTINCT v.id) AS total_initiatives,
        COUNT(DISTINCT vk.vorgang_id) AS laws_enacted
    FROM vorgang_initiative vi
    JOIN vorgang v ON vi.vorgang_id = v.id
    LEFT JOIN verkuendung vk ON v.id = vk.vorgang_id
    WHERE v.vorgangstyp LIKE '%Gesetzgebung%'
    GROUP BY vi.urheber
    HAVING total_initiatives >= 10
)
SELECT 
    urheber AS initiative_source,
    total_initiatives,
    laws_enacted,
    ROUND(100.0 * laws_enacted / total_initiatives, 1) AS success_rate_pct
FROM initiative_stats
ORDER BY success_rate_pct DESC, laws_enacted DESC;

-- 2.2 Government vs. Faction success rates
SELECT 
    CASE 
        WHEN vi.urheber = 'Bundesregierung' THEN 'Government'
        WHEN vi.urheber LIKE 'Fraktion%' THEN 'Factions'
        ELSE 'Other'
    END AS initiator_type,
    COUNT(DISTINCT v.id) AS total_initiatives,
    COUNT(DISTINCT vk.vorgang_id) AS laws_enacted,
    ROUND(100.0 * COUNT(DISTINCT vk.vorgang_id) / COUNT(DISTINCT v.id), 1) AS success_rate_pct
FROM vorgang_initiative vi
JOIN vorgang v ON vi.vorgang_id = v.id
LEFT JOIN verkuendung vk ON v.id = vk.vorgang_id
WHERE v.vorgangstyp LIKE '%Gesetzgebung%'
GROUP BY initiator_type
ORDER BY success_rate_pct DESC;

-- ============================================================================
-- SECTION 3: PARLIAMENTARY ACTIVITY PATTERNS
-- ============================================================================

-- 3.1 Activity types and volumes
SELECT 
    typ AS activity_type,
    COUNT(*) AS total_count,
    ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM aktivitaet), 1) AS percentage
FROM aktivitaet
GROUP BY typ
ORDER BY total_count DESC
LIMIT 20;

-- 3.2 Written questions by Wahlperiode
SELECT 
    v.wahlperiode AS WP,
    COUNT(*) AS written_questions
FROM aktivitaet a
JOIN vorgang v ON a.vorgang_id = v.id
WHERE a.typ = 'Schriftliche Frage'
GROUP BY v.wahlperiode
ORDER BY v.wahlperiode DESC;

-- ============================================================================
-- SECTION 4: COMMITTEE SYSTEM ANALYSIS
-- ============================================================================

-- 4.1 Most active committees (by referrals)
SELECT 
    u.federfuehrend AS lead_committee,
    COUNT(*) AS total_referrals,
    COUNT(DISTINCT u.vorgang_id) AS unique_procedures
FROM ueberweisung u
WHERE u.federfuehrend IS NOT NULL 
  AND u.federfuehrend != ''
GROUP BY u.federfuehrend
ORDER BY total_referrals DESC
LIMIT 20;

-- 4.2 Committee workload by Wahlperiode
SELECT 
    v.wahlperiode AS WP,
    COUNT(DISTINCT u.vorgang_id) AS procedures_with_referrals,
    COUNT(*) AS total_referrals,
    ROUND(CAST(COUNT(*) AS FLOAT) / COUNT(DISTINCT u.vorgang_id), 1) AS avg_referrals_per_procedure
FROM ueberweisung u
JOIN vorgang v ON u.vorgang_id = v.id
GROUP BY v.wahlperiode
ORDER BY v.wahlperiode DESC;

-- ============================================================================
-- SECTION 5: DOCUMENT TYPES AND LEGISLATIVE SUCCESS
-- ============================================================================

-- 5.1 Drucksachen by type
SELECT 
    typ AS document_type,
    COUNT(*) AS total_documents,
    COUNT(DISTINCT vorgang_id) AS unique_procedures
FROM drucksache
GROUP BY typ
ORDER BY total_documents DESC;

-- 5.2 Drucksachen success rate (procedures with Drucksachen that became law)
SELECT 
    COUNT(DISTINCT d.vorgang_id) AS procedures_with_drucksachen,
    COUNT(DISTINCT vk.vorgang_id) AS procedures_became_law,
    ROUND(
        100.0 * COUNT(DISTINCT vk.vorgang_id) / COUNT(DISTINCT d.vorgang_id),
        1
    ) AS success_rate_pct
FROM drucksache d
JOIN vorgang v ON d.vorgang_id = v.id
LEFT JOIN verkuendung vk ON v.id = vk.vorgang_id
WHERE v.vorgangstyp LIKE '%Gesetzgebung%';

-- ============================================================================
-- SECTION 6: TEMPORAL ANALYSIS - DURATION STATISTICS
-- ============================================================================

-- 6.1 Processing speed distribution (WP 18-21)
-- CRITICAL: Use MIN(verkuendungsdatum) to get actual law enactment, not later announcements
WITH law_durations AS (
    SELECT 
        v.id,
        v.wahlperiode,
        v.datum AS start_date,
        MIN(SUBSTR(vk.verkuendungsdatum, 1, 10)) AS first_enactment,
        julianday(MIN(SUBSTR(vk.verkuendungsdatum, 1, 10))) - julianday(v.datum) AS days_to_enactment
    FROM vorgang v
    JOIN verkuendung vk ON v.id = vk.vorgang_id
    WHERE v.wahlperiode >= 18
      AND v.vorgangstyp LIKE '%Gesetzgebung%'
      AND vk.verkuendungsdatum IS NOT NULL
    GROUP BY v.id
)
SELECT 
    CASE 
        WHEN days_to_enactment <= 30 THEN 'Fast-track (≤30 days)'
        WHEN days_to_enactment <= 90 THEN 'Quick (31-90 days)'
        WHEN days_to_enactment <= 180 THEN 'Normal (91-180 days)'
        WHEN days_to_enactment <= 365 THEN 'Slow (181-365 days)'
        ELSE 'Very Slow (>365 days)'
    END AS speed_category,
    COUNT(*) AS law_count,
    ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM law_durations), 1) AS percentage,
    ROUND(AVG(days_to_enactment), 0) AS avg_days
FROM law_durations
GROUP BY speed_category
ORDER BY 
    CASE 
        WHEN speed_category = 'Fast-track (≤30 days)' THEN 1
        WHEN speed_category = 'Quick (31-90 days)' THEN 2
        WHEN speed_category = 'Normal (91-180 days)' THEN 3
        WHEN speed_category = 'Slow (181-365 days)' THEN 4
        ELSE 5
    END;

-- 6.2 Average processing time by Wahlperiode
WITH law_durations AS (
    SELECT 
        v.wahlperiode,
        julianday(MIN(SUBSTR(vk.verkuendungsdatum, 1, 10))) - julianday(v.datum) AS days_to_enactment
    FROM vorgang v
    JOIN verkuendung vk ON v.id = vk.vorgang_id
    WHERE v.vorgangstyp LIKE '%Gesetzgebung%'
      AND vk.verkuendungsdatum IS NOT NULL
    GROUP BY v.id
)
SELECT 
    wahlperiode AS WP,
    COUNT(*) AS laws_enacted,
    ROUND(MIN(days_to_enactment), 0) AS fastest_days,
    ROUND(MAX(days_to_enactment), 0) AS slowest_days,
    ROUND(AVG(days_to_enactment), 0) AS mean_days,
    ROUND(100.0 * SUM(CASE WHEN days_to_enactment <= 30 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_30days,
    ROUND(100.0 * SUM(CASE WHEN days_to_enactment <= 90 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_90days,
    ROUND(100.0 * SUM(CASE WHEN days_to_enactment <= 180 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_180days
FROM law_durations
WHERE wahlperiode >= 18
GROUP BY wahlperiode
ORDER BY wahlperiode DESC;

-- 6.3 Duration by initiative source (WP 18-21, ≥10 laws)
WITH law_durations AS (
    SELECT 
        vi.urheber,
        julianday(MIN(SUBSTR(vk.verkuendungsdatum, 1, 10))) - julianday(v.datum) AS days_to_enactment
    FROM vorgang v
    JOIN vorgang_initiative vi ON v.id = vi.vorgang_id
    JOIN verkuendung vk ON v.id = vk.vorgang_id
    WHERE v.wahlperiode >= 18
      AND v.vorgangstyp LIKE '%Gesetzgebung%'
      AND vk.verkuendungsdatum IS NOT NULL
    GROUP BY v.id, vi.urheber
)
SELECT 
    urheber AS initiative_source,
    COUNT(*) AS laws_enacted,
    ROUND(AVG(days_to_enactment), 0) AS avg_days,
    ROUND(AVG(days_to_enactment) / 30.0, 1) AS avg_months
FROM law_durations
GROUP BY urheber
HAVING COUNT(*) >= 10
ORDER BY avg_days;

-- 6.4 Fastest laws (same-day enactment)
SELECT 
    v.id,
    v.wahlperiode AS WP,
    SUBSTR(v.titel, 1, 80) AS law_title,
    v.datum AS start_date,
    MIN(SUBSTR(vk.verkuendungsdatum, 1, 10)) AS enactment_date,
    CAST(julianday(MIN(SUBSTR(vk.verkuendungsdatum, 1, 10))) - julianday(v.datum) AS INTEGER) AS days
FROM vorgang v
JOIN verkuendung vk ON v.id = vk.vorgang_id
WHERE v.wahlperiode >= 18
  AND v.vorgangstyp LIKE '%Gesetzgebung%'
GROUP BY v.id
HAVING days = 0
ORDER BY v.datum DESC
LIMIT 10;

-- 6.5 TRUE slow laws (first enactment >365 days)
-- This excludes cases where base law was enacted quickly but later announcements followed
WITH first_enactment AS (
    SELECT 
        v.id,
        v.wahlperiode,
        v.titel,
        v.datum AS start_date,
        MIN(SUBSTR(vk.verkuendungsdatum, 1, 10)) AS first_enactment_date,
        julianday(MIN(SUBSTR(vk.verkuendungsdatum, 1, 10))) - julianday(v.datum) AS days_to_first
    FROM vorgang v
    JOIN verkuendung vk ON v.id = vk.vorgang_id
    WHERE v.wahlperiode >= 18
      AND v.vorgangstyp LIKE '%Gesetzgebung%'
      AND vk.verkuendungsdatum IS NOT NULL
    GROUP BY v.id
)
SELECT 
    id,
    wahlperiode AS WP,
    SUBSTR(titel, 1, 80) AS law_title,
    start_date,
    first_enactment_date,
    CAST(days_to_first AS INTEGER) AS days,
    ROUND(days_to_first / 365.0, 1) AS years
FROM first_enactment
WHERE days_to_first > 365
ORDER BY days_to_first DESC;

-- 6.6 Analysis of multiple Verkündungen pattern
-- Shows laws with multiple promulgations to identify "Gesetz" vs "Bekanntmachung" patterns
SELECT 
    v.id,
    SUBSTR(v.titel, 1, 60) AS law_title,
    v.datum AS procedure_start,
    COUNT(DISTINCT vk.id) AS verkuendung_count,
    MIN(SUBSTR(vk.verkuendungsdatum, 1, 10)) AS first_verkuendung,
    MAX(SUBSTR(vk.verkuendungsdatum, 1, 10)) AS last_verkuendung,
    CAST(julianday(MIN(SUBSTR(vk.verkuendungsdatum, 1, 10))) - julianday(v.datum) AS INTEGER) AS days_to_first,
    CAST(julianday(MAX(SUBSTR(vk.verkuendungsdatum, 1, 10))) - julianday(v.datum) AS INTEGER) AS days_to_last
FROM vorgang v
JOIN verkuendung vk ON v.id = vk.vorgang_id
WHERE v.wahlperiode >= 18
  AND v.vorgangstyp LIKE '%Gesetzgebung%'
GROUP BY v.id
HAVING verkuendung_count > 1
  AND days_to_last > 1000
ORDER BY days_to_last DESC
LIMIT 20;

-- 6.7 Detailed view of Verkündung types for a specific case
-- Example: Ecuador trade agreement (ID 79638)
SELECT 
    vk.id,
    vk.verkuendungsdatum,
    vk.fundstelle,
    vk.titel,
    vk.einleitungstext
FROM verkuendung vk
WHERE vk.vorgang_id = '79638'
ORDER BY vk.verkuendungsdatum;

-- 6.8 Fast-track legislation categorization (WP 18-21)
-- Identifies patterns in the 883 laws enacted within 30 days
WITH fast_track AS (
    SELECT 
        v.id,
        v.titel,
        julianday(MIN(SUBSTR(vk.verkuendungsdatum, 1, 10))) - julianday(v.datum) AS days_to_enactment
    FROM vorgang v
    JOIN verkuendung vk ON v.id = vk.vorgang_id
    WHERE v.wahlperiode >= 18
      AND v.vorgangstyp LIKE '%Gesetzgebung%'
      AND vk.verkuendungsdatum IS NOT NULL
    GROUP BY v.id
    HAVING days_to_enactment <= 30
)
SELECT 
    CASE 
        WHEN titel LIKE '%COVID%' OR titel LIKE '%Corona%' OR titel LIKE '%Pandemie%' 
            OR titel LIKE '%epidemi%' THEN 'COVID-19 Emergency'
        WHEN titel LIKE '%Änderung%' OR titel LIKE '%Anpassung%' THEN 'Minor Amendments'
        WHEN titel LIKE '%Übereinkommen%' OR titel LIKE '%Abkommen%' OR titel LIKE '%Vertrag%' 
            OR titel LIKE '%Protokoll%' THEN 'International Treaties'
        WHEN titel LIKE '%Haushalt%' THEN 'Budget Laws'
        ELSE 'Other Legislation'
    END AS law_category,
    COUNT(*) AS law_count,
    ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM fast_track), 1) AS percentage
FROM fast_track
GROUP BY law_category
ORDER BY law_count DESC;

-- 6.9 Fast-track by initiative source
WITH fast_track AS (
    SELECT DISTINCT
        v.id,
        vi.urheber
    FROM vorgang v
    JOIN verkuendung vk ON v.id = vk.vorgang_id
    JOIN vorgang_initiative vi ON v.id = vi.vorgang_id
    WHERE v.wahlperiode >= 18
      AND v.vorgangstyp LIKE '%Gesetzgebung%'
      AND vk.verkuendungsdatum IS NOT NULL
      AND (julianday(MIN(SUBSTR(vk.verkuendungsdatum, 1, 10))) - julianday(v.datum)) <= 30
    GROUP BY v.id, vi.urheber
)
SELECT 
    urheber AS initiative_source,
    COUNT(*) AS fast_track_laws,
    ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM fast_track), 1) AS percentage
FROM fast_track
GROUP BY urheber
ORDER BY fast_track_laws DESC
LIMIT 15;

-- ============================================================================
-- SECTION 7: DATA QUALITY CHECKS
-- ============================================================================

-- 7.1 Check for duplicate Verkündungen
-- Identifies cases where same vorgang has multiple identical Verkündungen
SELECT 
    vorgang_id,
    COUNT(*) AS verkuendung_count,
    COUNT(DISTINCT verkuendungsdatum) AS unique_dates,
    COUNT(DISTINCT fundstelle) AS unique_fundstellen
FROM verkuendung
GROUP BY vorgang_id
HAVING verkuendung_count > 1
  AND unique_dates < verkuendung_count
ORDER BY verkuendung_count DESC
LIMIT 20;

-- 7.2 Count laws by Wahlperiode with duplicate handling
SELECT 
    v.wahlperiode AS WP,
    COUNT(*) AS total_verkuendungen,
    COUNT(DISTINCT v.id) AS unique_vorgaenge,
    ROUND(CAST(COUNT(*) AS FLOAT) / COUNT(DISTINCT v.id), 2) AS avg_verkuendungen_per_vorgang
FROM vorgang v
JOIN verkuendung vk ON v.id = vk.vorgang_id
WHERE v.wahlperiode >= 18
  AND v.vorgangstyp LIKE '%Gesetzgebung%'
GROUP BY v.wahlperiode
ORDER BY v.wahlperiode DESC;

-- 7.3 Identify procedures with missing or invalid dates
SELECT 
    COUNT(*) AS total_procedures,
    SUM(CASE WHEN datum IS NULL OR datum = '' THEN 1 ELSE 0 END) AS missing_start_date,
    SUM(CASE WHEN LENGTH(datum) < 10 THEN 1 ELSE 0 END) AS invalid_date_format
FROM vorgang
WHERE vorgangstyp LIKE '%Gesetzgebung%';

-- ============================================================================
-- SECTION 8: SUMMARY STATISTICS
-- ============================================================================

-- 8.1 Overall statistics for complete dataset (WP 7-21)
SELECT 
    COUNT(*) AS total_legislative_procedures,
    COUNT(DISTINCT CASE WHEN EXISTS (
        SELECT 1 FROM verkuendung v WHERE v.vorgang_id = vorgang.id
    ) THEN id END) AS total_laws_enacted,
    ROUND(
        100.0 * COUNT(DISTINCT CASE WHEN EXISTS (
            SELECT 1 FROM verkuendung v WHERE v.vorgang_id = vorgang.id
        ) THEN id END) / COUNT(*),
        1
    ) AS overall_success_rate_pct,
    MIN(wahlperiode) AS earliest_wahlperiode,
    MAX(wahlperiode) AS latest_wahlperiode
FROM vorgang
WHERE vorgangstyp LIKE '%Gesetzgebung%';

-- 8.2 Modern era summary (WP 18-21, 2017-2025)
WITH modern_laws AS (
    SELECT 
        v.id,
        julianday(MIN(SUBSTR(vk.verkuendungsdatum, 1, 10))) - julianday(v.datum) AS days_to_enactment
    FROM vorgang v
    JOIN verkuendung vk ON v.id = vk.vorgang_id
    WHERE v.wahlperiode >= 18
      AND v.vorgangstyp LIKE '%Gesetzgebung%'
      AND vk.verkuendungsdatum IS NOT NULL
    GROUP BY v.id
)
SELECT 
    COUNT(*) AS total_laws,
    ROUND(AVG(days_to_enactment), 0) AS avg_days,
    ROUND(AVG(days_to_enactment) / 30.0, 1) AS avg_months,
    MIN(days_to_enactment) AS fastest_days,
    MAX(days_to_enactment) AS slowest_days,
    ROUND(100.0 * SUM(CASE WHEN days_to_enactment <= 30 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_fast_track,
    SUM(CASE WHEN days_to_enactment > 365 THEN 1 ELSE 0 END) AS laws_over_1year
FROM modern_laws;

-- ============================================================================
-- END OF QUERIES
-- ============================================================================
