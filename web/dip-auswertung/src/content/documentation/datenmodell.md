---
title: "Datenmodell"
description: "Verständnis der DIP-Datenbankstruktur"
order: 2
slug: datenmodell
---

# Datenmodell

Die DIP-Auswertungsplattform basiert auf einer relationalen SQLite-Datenbank, die die Struktur der offiziellen DIP-API widerspiegelt und optimiert.

## Kernentitäten

### Vorgang

Ein **Vorgang** ist die zentrale Einheit und repräsentiert einen parlamentarischen Prozess.

**Wichtige Felder:**

- `id` (TEXT): Eindeutige ID (z.B. "19/123456")
- `titel` (TEXT): Titel des Vorgangs
- `vorgangstyp` (TEXT): Art des Vorgangs (z.B. "Gesetzgebung")
- `wahlperiode` (INTEGER): Zugehörige Wahlperiode
- `datum` (TEXT): Startdatum
- `beratungsstand` (TEXT): Aktueller Status

**Beziehungen:**

- Hat viele **Aktivitäten** (über `aktivitaet_vorgangsbezug`)
- Hat viele **Drucksachen** (über `drucksache_vorgangsbezug`)
- Hat viele **Initiativen** (über `vorgang_initiative`)
- Hat optional **Verkündungen** (bei Gesetzen)

### Entitätsbeziehungen

Das folgende Diagramm zeigt die Beziehungen zwischen den Hauptentitäten:

```mermaid

erDiagram
    VORGANG ||--o{ AKTIVITAET_VORGANGSBEZUG : "hat"
    VORGANG ||--o{ DRUCKSACHE_VORGANGSBEZUG : "hat"
    VORGANG ||--o{ VORGANG_INITIATIVE : "hat"
    VORGANG ||--o| VERKUENDUNG : "kann haben"

    AKTIVITAET ||--o{ AKTIVITAET_VORGANGSBEZUG : "bezieht sich auf"
    DRUCKSACHE ||--o{ DRUCKSACHE_VORGANGSBEZUG : "bezieht sich auf"

    VORGANG {
        text id PK
        text titel
        text vorgangstyp
        integer wahlperiode
        text datum
        text beratungsstand
    }

    AKTIVITAET {
        text id PK
        text titel
        text aktivitaetsart
        text datum
        integer wahlperiode
    }

    DRUCKSACHE {
        text id PK
        text dokumentnummer
        text drucksachetyp
        text datum
        text fundstelle_pdf_url
    }

    VERKUENDUNG {
        text vorgang_id FK
        text verkuendungsdatum
        text fundstelle
    }
```

### Aktivität

Eine **Aktivität** beschreibt einen parlamentarischen Akt (Beratung, Beschluss, Anfrage, etc.).

**Wichtige Felder:**

- `id` (TEXT): Eindeutige ID
- `titel` (TEXT): Beschreibung der Aktivität
- `aktivitaetsart` (TEXT): Art der Aktivität
- `datum` (TEXT): Datum der Durchführung
- `wahlperiode` (INTEGER): Zugehörige Wahlperiode

**Kategorisierung:**
Aktivitäten werden automatisch kategorisiert:

- **Gesetzgebung**: Beratungen, Beschlüsse zu Gesetzen
- **Kontrolle**: Anfragen, Berichte, Untersuchungsausschüsse
- **EU-Angelegenheiten**: EU-bezogene Aktivitäten
- **Sonstige**: Alle anderen

**Beziehungen:**

```mermaid
erDiagram
    AKTIVITAET ||--o{ AKTIVITAET_VORGANGSBEZUG : "bezieht sich auf"
    AKTIVITAET ||--o{ DRUCKSACHE : "kann referenzieren"

    AKTIVITAET_VORGANGSBEZUG }o--|| VORGANG : "verknüpft"

    AKTIVITAET {
        text id PK
        text titel
        text aktivitaetsart
        text datum
        integer wahlperiode
    }

    AKTIVITAET_VORGANGSBEZUG {
        text aktivitaet_id FK
        text vorgang_id FK
    }
```

- Ist mit Vorgängen verknüpft (über `aktivitaet_vorgangsbezug`)
- Kann mit Drucksachen assoziiert sein
- Kann Plenarprotokolle referenzieren

**Visualisierung der Aktivitätskategorisierung:**

```mermaid
graph TD
    A[Aktivität] --> B{Aktivitätsart}
    B -->|Beratung, Beschluss| C[Gesetzgebung]
    B -->|Anfrage, Bericht| D[Kontrolle]
    B -->|EU-Vorlage, EU-Subsidiarität| E[EU-Angelegenheiten]
    B -->|Andere| F[Sonstige]

    C --> G[Erste Beratung]
    C --> H[Zweite Beratung]
    C --> I[Dritte Beratung]

    D --> J[Kleine Anfrage]
    D --> K[Große Anfrage]
    D --> L[Unterrichtung]
```

### Drucksache

Eine **Drucksache** ist ein offizielles Dokument des Bundestages.

**Wichtige Felder:**

- `id` (TEXT): Eindeutige ID
- `dokumentnummer` (TEXT): Offizielle Nummer (z.B. "19/12345")
- `drucksachetyp` (TEXT): Typ (Gesetzentwurf, Antrag, Beschlussempfehlung, etc.)
- `datum` (TEXT): Veröffentlichungsdatum
- `fundstelle_pdf_url` (TEXT): Link zum PDF

### Verkündung

Eine **Verkündung** dokumentiert die Veröffentlichung eines beschlossenen Gesetzes.

**Wichtige Felder:**

- `vorgang_id` (TEXT): Referenz zum Vorgang
- `verkuendungsdatum` (TEXT): Datum der Verkündung
- `fundstelle` (TEXT): Fundstelle im Bundesgesetzblatt

### Gesamtübersicht

Das folgende Diagramm zeigt die vollständige Datenbankstruktur mit allen Entitäten und ihren Beziehungen:

```mermaid
erDiagram
    VORGANG ||--o{ AKTIVITAET_VORGANGSBEZUG : "hat"
    VORGANG ||--o{ DRUCKSACHE_VORGANGSBEZUG : "hat"
    VORGANG ||--o{ VORGANG_INITIATIVE : "hat"
    VORGANG ||--o| VERKUENDUNG : "kann haben"

    AKTIVITAET ||--o{ AKTIVITAET_VORGANGSBEZUG : "bezieht sich auf"
    DRUCKSACHE ||--o{ DRUCKSACHE_VORGANGSBEZUG : "bezieht sich auf"

    AKTIVITAET_VORGANGSBEZUG }o--|| VORGANG : "verknüpft"
    AKTIVITAET_VORGANGSBEZUG }o--|| AKTIVITAET : "verknüpft"

    DRUCKSACHE_VORGANGSBEZUG }o--|| VORGANG : "verknüpft"
    DRUCKSACHE_VORGANGSBEZUG }o--|| DRUCKSACHE : "verknüpft"

    VORGANG_INITIATIVE }o--|| VORGANG : "verknüpft"

    VERKUENDUNG ||--|| VORGANG : "gehört zu"

    VORGANG {
        text id PK
        text titel
        text vorgangstyp
        integer wahlperiode
        text datum
        text beratungsstand
    }

    AKTIVITAET {
        text id PK
        text titel
        text aktivitaetsart
        text datum
        integer wahlperiode
    }

    DRUCKSACHE {
        text id PK
        text dokumentnummer
        text drucksachetyp
        text datum
        text fundstelle_pdf_url
    }

    VERKUENDUNG {
        text vorgang_id FK
        text verkuendungsdatum
        text fundstelle
    }

    AKTIVITAET_VORGANGSBEZUG {
        text aktivitaet_id FK
        text vorgang_id FK
    }

    DRUCKSACHE_VORGANGSBEZUG {
        text drucksache_id FK
        text vorgang_id FK
    }

    VORGANG_INITIATIVE {
        text vorgang_id FK
        text initiative
    }
```


## Verknüpfungstabellen

### aktivitaet_vorgangsbezug

Verbindet Aktivitäten mit Vorgängen (n:m Beziehung).

### drucksache_vorgangsbezug

Verbindet Drucksachen mit Vorgängen (n:m Beziehung).

### vorgang_initiative

Speichert die Initiatoren eines Vorgangs (z.B. "Bundesregierung", "CDU/CSU").

## Indizes

Für performante Abfragen sind folgende Indizes definiert:

```sql

-- Vorgang
CREATE INDEX idx_vorgang_wahlperiode ON vorgang(wahlperiode);
CREATE INDEX idx_vorgang_vorgangstyp ON vorgang(vorgangstyp);

-- Aktivität
CREATE INDEX idx_aktivitaet_datum ON aktivitaet(datum);
CREATE INDEX idx_aktivitaet_wahlperiode ON aktivitaet(wahlperiode);

-- Verknüpfungen
CREATE INDEX idx_aktivitaet_vorgangsbezug_vorgang_id
  ON aktivitaet_vorgangsbezug(vorgang_id);
CREATE INDEX idx_drucksache_vorgangsbezug_vorgang_id
  ON drucksache_vorgangsbezug(vorgang_id);

```

## Abfragemuster

### Gesetze mit Verkündung

```sql
SELECT v.*, vk.verkuendungsdatum
FROM vorgang v
INNER JOIN verkuendung vk ON vk.vorgang_id = v.id
WHERE v.vorgangstyp LIKE '%Gesetzgebung%';
```

### Aktivitäten eines Vorgangs

```sql
SELECT a.*
FROM aktivitaet a
INNER JOIN aktivitaet_vorgangsbezug av ON av.aktivitaet_id = a.id
WHERE av.vorgang_id = ?
ORDER BY a.datum DESC;
```

### Durchlaufzeit eines Gesetzes

```sql
SELECT
  CAST(JULIANDAY(vk.verkuendungsdatum) - JULIANDAY(MIN(a.datum)) AS INTEGER) as days
FROM vorgang v
INNER JOIN verkuendung vk ON vk.vorgang_id = v.id
INNER JOIN aktivitaet_vorgangsbezug av ON av.vorgang_id = v.id
INNER JOIN aktivitaet a ON av.aktivitaet_id = a.id
WHERE v.id = ?;
```
