// src/server/routes/api/v1/aktivitaeten/[id].get.ts
import { createError, defineEventHandler } from "h3";
import { db } from "../../../db/sqlite";

export default defineEventHandler(async (event) => {
    const id = event.context.params?.['id'];

    if (!id) {
        throw createError({
            statusCode: 400,
            statusMessage: "Aktivitaet ID is required",
        });
    }

    // Get aktivitaet details
    const aktivitaet = db
        .prepare(
            `
    SELECT 
      id,
      titel,
      aktivitaetsart,
      typ,
      dokumentart,
      datum,
      aktualisiert,
      abstract,
      wahlperiode,
      fundstelle_dokumentnummer,
      fundstelle_datum,
      fundstelle_pdf_url,
      fundstelle_xml_url,
      CASE 
        WHEN aktivitaetsart LIKE '%Anfrage%' 
          OR aktivitaetsart LIKE '%Frage%'
          OR aktivitaetsart = 'Antwort'
        THEN 'Kontrolle'
        WHEN aktivitaetsart LIKE '%Gesetz%'
          OR aktivitaetsart = 'Gesetzentwurf'
        THEN 'Gesetzgebung'
        ELSE 'Sonstige'
      END as kategorie
    FROM aktivitaet
    WHERE id = ?
  `
        )
        .get(id);

    if (!aktivitaet) {
        throw createError({
            statusCode: 404,
            statusMessage: "Aktivitaet not found",
        });
    }

    // Get related vorgaenge
    const vorgaenge = db
        .prepare(
            `
    SELECT 
      av.vorgang_id as id,
      av.titel,
      av.vorgangstyp,
      av.vorgangsposition
    FROM aktivitaet_vorgangsbezug av
    WHERE av.aktivitaet_id = ?
    ORDER BY av.display_order
  `
        )
        .all(id) as Array<{
            id: string;
            titel: string;
            vorgangstyp: string;
            vorgangsposition: string;
        }>;

    // Get related drucksachen through vorgaenge
    const drucksachen = db
        .prepare(
            `
    SELECT DISTINCT
      d.id,
      d.drucksachetyp,
      d.dokumentnummer,
      d.datum,
      d.titel,
      d.fundstelle_pdf_url,
      dv.vorgang_id
    FROM drucksache d
    JOIN drucksache_vorgangsbezug dv ON d.id = dv.drucksache_id
    WHERE dv.vorgang_id IN (
      SELECT vorgang_id 
      FROM aktivitaet_vorgangsbezug 
      WHERE aktivitaet_id = ?
    )
    ORDER BY d.datum DESC
    LIMIT 50
  `
        )
        .all(id) as Array<{
            id: string;
            drucksachetyp: string;
            dokumentnummer: string;
            datum: string;
            titel: string;
            fundstelle_pdf_url: string | null;
            vorgang_id: string;
        }>

    return {
        ...aktivitaet,
        vorgaenge,
        drucksachen,
    };
});
