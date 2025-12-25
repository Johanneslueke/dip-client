// src/server/routes/api/vorgaenge/[id].get.ts
import { defineEventHandler, getRouterParam } from "h3";
import { db } from "../../../db/sqlite";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");

  if (!id) {
    throw new Error("Vorgang ID is required");
  }

  // Get the main vorgang data
  const vorgang = db
    .prepare(
      `
      SELECT 
        id,
        titel,
        vorgangstyp,
        typ,
        abstract,
        aktualisiert,
        archiv,
        beratungsstand,
        datum,
        gesta,
        kom,
        mitteilung,
        ratsdok,
        sek,
        wahlperiode
      FROM vorgang
      WHERE id = ?
    `
    )
    .get(id);

  if (!vorgang) {
    throw new Error("Vorgang not found");
  }

  // Get related initiatives
  const initiatives = db
    .prepare(
      `
      SELECT DISTINCT initiative
      FROM vorgang_initiative
      WHERE vorgang_id = ?
      ORDER BY initiative
    `
    )
    .all(id) as Array<{ initiative: string }>;

  // Get related sachgebiete
  const sachgebiete = db
    .prepare(
      `
      SELECT DISTINCT sachgebiet
      FROM vorgang_sachgebiet
      WHERE vorgang_id = ?
      ORDER BY sachgebiet
    `
    )
    .all(id) as Array<{ sachgebiet: string }>;

  // Get related deskriptoren
  const deskriptoren = db
    .prepare(
      `
      SELECT name, typ
      FROM vorgang_deskriptor
      WHERE vorgang_id = ?
      ORDER BY id
    `
    )
    .all(id) as Array<{ name: string; typ: string }>;

  // Get related drucksachen
  const drucksachen = db
    .prepare(
      `
      SELECT 
        d.id,
        d.dokumentnummer,
        d.drucksachetyp,
        d.titel,
        d.datum,
        d.fundstelle_pdf_url,
        dv.display_order
      FROM drucksache d
      INNER JOIN drucksache_vorgangsbezug dv ON d.id = dv.drucksache_id
      WHERE dv.vorgang_id = ?
      ORDER BY dv.display_order
    `
    )
    .all(id) as Array<{
      id: string;
      dokumentnummer: string;
      drucksachetyp: string;
      titel: string;
      datum: string;
      fundstelle_pdf_url: string | null;
      display_order: number;
    }>;

  return {
    ...vorgang,
    initiatives: initiatives.map((i) => i.initiative),
    sachgebiete: sachgebiete.map((s) => s.sachgebiet),
    deskriptoren: deskriptoren,
    drucksachen: drucksachen,
  };
});
