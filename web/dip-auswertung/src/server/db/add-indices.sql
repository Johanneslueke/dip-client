-- Performance Optimization: Add Indices for API Queries
-- This file should be run once against the database to improve query performance

-- Vorgang table indices
CREATE INDEX IF NOT EXISTS idx_vorgang_vorgangstyp ON vorgang(vorgangstyp);
CREATE INDEX IF NOT EXISTS idx_vorgang_wahlperiode ON vorgang(wahlperiode);
CREATE INDEX IF NOT EXISTS idx_vorgang_beratungsstand ON vorgang(beratungsstand);
CREATE INDEX IF NOT EXISTS idx_vorgang_id_vorgangstyp ON vorgang(id, vorgangstyp);
CREATE INDEX IF NOT EXISTS idx_vorgang_id_wahlperiode ON vorgang(id, wahlperiode);

-- Aktivitaet table indices
CREATE INDEX IF NOT EXISTS idx_aktivitaet_aktivitaetsart ON aktivitaet(aktivitaetsart);
CREATE INDEX IF NOT EXISTS idx_aktivitaet_wahlperiode ON aktivitaet(wahlperiode);
CREATE INDEX IF NOT EXISTS idx_aktivitaet_id_wahlperiode ON aktivitaet(id, wahlperiode);
CREATE INDEX IF NOT EXISTS idx_aktivitaet_datum ON aktivitaet(datum);

-- Foreign key indices for JOINs
CREATE INDEX IF NOT EXISTS idx_vorgang_initiative_vorgang_id ON vorgang_initiative(vorgang_id);
CREATE INDEX IF NOT EXISTS idx_vorgang_initiative_initiative ON vorgang_initiative(initiative);
CREATE INDEX IF NOT EXISTS idx_vorgang_sachgebiet_vorgang_id ON vorgang_sachgebiet(vorgang_id);
CREATE INDEX IF NOT EXISTS idx_vorgang_sachgebiet_sachgebiet ON vorgang_sachgebiet(sachgebiet);
CREATE INDEX IF NOT EXISTS idx_aktivitaet_vorgangsbezug_vorgang_id ON aktivitaet_vorgangsbezug(vorgang_id);
CREATE INDEX IF NOT EXISTS idx_aktivitaet_vorgangsbezug_aktivitaet_id ON aktivitaet_vorgangsbezug(aktivitaet_id);
CREATE INDEX IF NOT EXISTS idx_verkuendung_vorgang_id ON verkuendung(vorgang_id);

-- Optimize LIKE queries (prefix searches)
CREATE INDEX IF NOT EXISTS idx_vorgang_vorgangstyp_prefix ON vorgang(vorgangstyp COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS idx_aktivitaet_aktivitaetsart_prefix ON aktivitaet(aktivitaetsart COLLATE NOCASE);

-- Optional: Partial indices for common filters
CREATE INDEX IF NOT EXISTS idx_vorgang_gesetzgebung ON vorgang(wahlperiode) WHERE vorgangstyp LIKE '%Gesetzgebung%';
CREATE INDEX IF NOT EXISTS idx_aktivitaet_kontrolle ON aktivitaet(wahlperiode) WHERE aktivitaetsart LIKE '%Anfrage%' OR aktivitaetsart LIKE '%Frage%';

-- Verkuendung indices
CREATE INDEX IF NOT EXISTS idx_verkuendung_verkuendungsdatum ON verkuendung(verkuendungsdatum);
