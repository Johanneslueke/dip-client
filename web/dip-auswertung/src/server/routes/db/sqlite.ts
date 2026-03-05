// src/server/routes/db/sqlite.ts
import Database from "better-sqlite3";
import { resolve } from "path";
import File from "fs";

const dbPath = process.env.DIP_DB_PATH || resolve(process.cwd(), "./../../dip.clean.db");

if (File.existsSync(dbPath)) {
    console.log(`Using database at ${dbPath}`);
} else {
    console.error(`Database file not found at ${dbPath}`);
    process.exit(1);
}
const db = new Database(dbPath, { readonly: false });

// Connection Pool für bessere Performance
db.pragma("journal_mode = WAL");
db.pragma("cache_size = 10000");
db.pragma("synchronous = NORMAL");
db.pragma("temp_store = MEMORY");

// Create performance indices if they don't exist
function createIndices() {
    const indices = [
        // Vorgang table indices
        "CREATE INDEX IF NOT EXISTS idx_vorgang_vorgangstyp ON vorgang(vorgangstyp)",
        "CREATE INDEX IF NOT EXISTS idx_vorgang_wahlperiode ON vorgang(wahlperiode)",
        "CREATE INDEX IF NOT EXISTS idx_vorgang_beratungsstand ON vorgang(beratungsstand)",
        "CREATE INDEX IF NOT EXISTS idx_vorgang_id_type ON vorgang(id, vorgangstyp)",
        "CREATE INDEX IF NOT EXISTS idx_vorgang_id_wahlperiode ON vorgang(id, wahlperiode)",

        // Aktivitaet table indices
        "CREATE INDEX IF NOT EXISTS idx_aktivitaet_aktivitaetsart ON aktivitaet(aktivitaetsart)",
        "CREATE INDEX IF NOT EXISTS idx_aktivitaet_wahlperiode ON aktivitaet(wahlperiode)",
        "CREATE INDEX IF NOT EXISTS idx_aktivitaet_id_wahlperiode ON aktivitaet(id, wahlperiode)",
        "CREATE INDEX IF NOT EXISTS idx_aktivitaet_datum ON aktivitaet(datum)",

        // Foreign key indices for faster JOINs
        "CREATE INDEX IF NOT EXISTS idx_vorgang_initiative_vgid ON vorgang_initiative(vorgang_id)",
        "CREATE INDEX IF NOT EXISTS idx_vorgang_initiative_init ON vorgang_initiative(initiative)",
        "CREATE INDEX IF NOT EXISTS idx_vorgang_sachgebiet_vgid ON vorgang_sachgebiet(vorgang_id)",
        "CREATE INDEX IF NOT EXISTS idx_vorgang_sachgebiet_sach ON vorgang_sachgebiet(sachgebiet)",
        "CREATE INDEX IF NOT EXISTS idx_aktivitaet_vorgangsbezug_vgid ON aktivitaet_vorgangsbezug(vorgang_id)",
        "CREATE INDEX IF NOT EXISTS idx_aktivitaet_vorgangsbezug_akid ON aktivitaet_vorgangsbezug(aktivitaet_id)",
        "CREATE INDEX IF NOT EXISTS idx_verkuendung_vorgang_id ON verkuendung(vorgang_id)",

        // Compound indices for common query patterns
        "CREATE INDEX IF NOT EXISTS idx_vorgang_type_wp ON vorgang(vorgangstyp, wahlperiode)",
        "CREATE INDEX IF NOT EXISTS idx_aktivitaet_art_wp ON aktivitaet(aktivitaetsart, wahlperiode)",

        // -- Optimize LIKE queries (prefix searches)
        "CREATE INDEX IF NOT EXISTS idx_vorgang_vorgangstyp_prefix ON vorgang(vorgangstyp COLLATE NOCASE)",
        "CREATE INDEX IF NOT EXISTS idx_aktivitaet_aktivitaetsart_prefix ON aktivitaet(aktivitaetsart COLLATE NOCASE)",

        // Optional: Partial indices for common filters
        "CREATE INDEX IF NOT EXISTS idx_vorgang_gesetzgebung ON vorgang(wahlperiode) WHERE vorgangstyp LIKE '%Gesetzgebung%'",
        "CREATE INDEX IF NOT EXISTS idx_aktivitaet_kontrolle ON aktivitaet(wahlperiode) WHERE aktivitaetsart LIKE '%Anfrage%' OR aktivitaetsart LIKE '%Frage%'",

        // Verkuendung indices
        "CREATE INDEX IF NOT EXISTS idx_verkuendung_verkuendungsdatum ON verkuendung(verkuendungsdatum)"
    ];

    try {
        indices.forEach(sql => {
            db.exec(sql);
        });
        console.log("✓ Database indices created/verified successfully");
    } catch (error) {
        console.warn("⚠ Warning: Could not create all indices:", error);
    }
}

createIndices();

export { db };