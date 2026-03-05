---
title: "API Dokumentation"
description: "Backend-Schnittstellen und Endpunkte"
order: 3
slug: api
draft: true
---

# API Dokumentation

Die Backend-API basiert auf **Nitro/H3** und bietet RESTful Endpunkte für den Datenzugriff.

## Basis-URL

```
/api/v1/
```

## Übersicht Endpunkte

### Statistiken

#### `GET /api/v1/statistics`

Liefert globale Statistiken über alle Vorgänge.

**Response:**

```json
{
  "overview": {
    "totalVorgaenge": 11234,
    "totalGesetze": 1456,
    "successRate": 12.9
  },
  "byWahlperiode": [...],
  "byVorgangstyp": [...]
}
```

#### `GET /api/v1/overview`

Überblick über alle Entitäten.

**Response:**

```json
{
  "totalVorgaenge": 11234,
  "totalVorgangstypen": 45,
  "totalAktivitaeten": 134567,
  "totalPlenarprotokolle": 3456,
  "totalDrucksachen": 567890
}
```

#### `GET /api/v1/insights`

Schnelle Insights und Kennzahlen.

**Response:**

```json
{
  "fastTrackPercentage": 8.5,
  "fastTrackCount": 124,
  "controlPercentage": 65.3,
  "legislativePercentage": 34.7
}
```

### Gesetzgebung

#### `GET /api/v1/gesetzgebung`

Detaillierte Gesetzgebungsstatistiken.

**Response:**

```json
{
  "overview": {
    "totalVorgaenge": 11234,
    "enactedLaws": 1456,
    "successRate": 12.9,
    "avgDuration": 145
  },
  "byWahlperiode": [...],
  "speedDistribution": {
    "fastTrack": 124,
    "normal": 890,
    "slow": 442
  },
  "topInitiators": [...]
}
```

#### `GET /api/v1/gesetzgebung/by-year`

Jährliche Gesetzgebungsstatistiken.

**Query Parameter:**

- `wahlperiode` (optional): Filterung nach Wahlperiode

**Response:**

```json
{
  "data": [
    {
      "year": 2020,
      "total": 234,
      "fastTrack": 45,
      "normal": 156,
      "slow": 33
    }
  ],
  "wahlperiode": 19
}
```

#### `GET /api/v1/gesetzgebung/by-year-details`

Vorgänge eines bestimmten Jahres.

**Query Parameter:**

- `year` (required): Jahr
- `wahlperiode` (optional): Filterung nach Wahlperiode
- `limit` (optional, default: 50): Anzahl Ergebnisse
- `offset` (optional, default: 0): Offset für Pagination
- `sort` (optional, default: datum_desc): Sortierung

**Response:**

```json
{
  "data": [...],
  "total": 234,
  "limit": 50,
  "offset": 0,
  "year": 2020,
  "wahlperiode": 19
}
```

### Aktivitäten

#### `GET /api/v1/aktivitaeten`

Statistiken über Aktivitäten.

**Response:**

```json
{
  "totalActivities": 134567,
  "categorizedActivities": {
    "control": 87654,
    "legislative": 46913
  },
  "byCategory": [...],
  "byWahlperiode": [...]
}
```

#### `GET /api/v1/aktivitaeten/list`

Liste von Aktivitäten mit Filterung.

**Query Parameter:**

- `kategorie` (optional): Kategorie (Gesetzgebung, Kontrolle, EU-Angelegenheiten, Sonstige)
- `wahlperiode` (optional): Wahlperiode
- `aktivitaetsart` (optional): Aktivitätsart
- `dateFrom` / `dateTo` (optional): Datumsbereich
- `sort` (optional): Sortierung
- `limit` / `offset` (optional): Pagination

**Response:**

```json
{
  "data": [...],
  "total": 1234,
  "limit": 50,
  "offset": 0
}
```

#### `GET /api/v1/aktivitaeten/filters`

Verfügbare Filterwerte.

**Query Parameter:**

- `kategorie` (optional): Vorgefilterte Kategorie

**Response:**

```json
{
  "wahlperioden": [7, 8, ..., 21],
  "aktivitaetsarten": [...],
  "dateRange": {
    "minDatum": "1972-01-15",
    "maxDatum": "2025-12-20"
  }
}
```

#### `GET /api/v1/aktivitaeten/:id`

Details einer einzelnen Aktivität.

**Response:**

```json
{
  "id": "123456",
  "titel": "...",
  "aktivitaetsart": "...",
  "datum": "2020-05-15",
  "vorgaenge": [...],
  "drucksachen": [...]
}
```

### Vorgänge

#### `GET /api/v1/vorgaenge`

Liste von Vorgängen mit Filterung.

**Query Parameter:**

- `typ` (optional): Vorgangstyp
- `wahlperiode` (optional): Wahlperiode
- `initiative` (optional): Initiative
- `sachgebiet` (optional): Sachgebiet
- `beratungsstand` (optional): Beratungsstand
- `dateFrom` / `dateTo` (optional): Datumsbereich
- `hasDrucksachen` (optional): true/false
- `sort` (optional): Sortierung
- `limit` / `offset` (optional): Pagination

**Response:**

```json
{
  "data": [...],
  "total": 5678,
  "limit": 50,
  "offset": 0
}
```

#### `GET /api/v1/vorgaenge/filters`

Verfügbare Filterwerte.

**Query Parameter:**

- `typ` (optional): Vorgefiltert nach Typ

**Response:**

```json
{
  "wahlperioden": [...],
  "initiatives": [...],
  "sachgebiete": [...],
  "beratungsstaende": [...],
  "dateRange": {...}
}
```

#### `GET /api/v1/vorgaenge/:id`

Details eines einzelnen Vorgangs.

**Response:**

```json
{
  "id": "19/12345",
  "titel": "...",
  "vorgangstyp": "...",
  "datum": "2020-05-15",
  "aktivitaeten": [...],
  "drucksachen": [...],
  "initiatives": [...],
  "verkuendung": {...}
}
```

#### `GET /api/v1/vorgaenge/by-initiative`

Vorgänge einer bestimmten Initiative.

**Query Parameter:**

- `initiative` (required): Name der Initiative
- Weitere Filter wie bei `/vorgaenge`

## Performance-Hinweise

- Alle List-Endpunkte unterstützen Pagination (limit/offset)
- Indizes sind für häufige Filterfelder optimiert
- Große Datenmengen werden server-seitig aggregiert
- Caching wird für Statistik-Endpunkte verwendet
