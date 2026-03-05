---
title: "Statistiken erklärt"
description: "Verständnis der Berechnungen und Kennzahlen"
order: 5
slug: statistiken
---

# Statistiken erklärt

Diese Seite erklärt, wie die verschiedenen Statistiken und Kennzahlen berechnet werden.

## Gesetzgebungsstatistiken

### Erfolgsquote (Success Rate)

**Definition**: Anteil der Gesetzgebungsvorgänge, die zu einem verkündeten Gesetz führten.

**Berechnung:**

```
Erfolgsquote = (Anzahl verkündete Gesetze / Gesamtzahl Gesetzgebungsvorgänge) × 100
```

**Beispiel**: 1.456 verkündete Gesetze bei 11.234 Gesetzgebungsvorgängen:

```
12,9% = (1.456 / 11.234) × 100
```

**Interpretation**: Eine niedrige Erfolgsquote ist normal - viele Vorgänge werden abgelehnt, zurückgezogen oder erledigen sich anders.

### Durchschnittliche Dauer

**Definition**: Mittlere Zeit vom ersten parlamentarischen Akt bis zur Verkündung.

**Berechnung:**

```
SELECT AVG(
  JULIANDAY(verkuendungsdatum) - JULIANDAY(MIN(aktivitaet.datum))
) as avgDuration
FROM vorgang
JOIN verkuendung ON verkuendung.vorgang_id = vorgang.id
JOIN aktivitaet_vorgangsbezug ON aktivitaet_vorgangsbezug.vorgang_id = vorgang.id
JOIN aktivitaet ON aktivitaet.id = aktivitaet_vorgangsbezug.aktivitaet_id
WHERE vorgangstyp LIKE '%Gesetzgebung%'
GROUP BY vorgang.id
```

**Einheit**: Tage

### Geschwindigkeitskategorien

Gesetze werden nach ihrer Durchlaufzeit kategorisiert:

#### Fast-Track (≤30 Tage)

- **Definition**: Eilverfahren
- **Beispiele**: Krisenbewältigungsgesetze, dringende Haushaltsanpassungen
- **Anteil**: ~8-10% aller Gesetze
- **Kontext**: Oft bei nationalen Notlagen oder EU-Vorgaben mit engen Fristen

#### Normal (31-180 Tage)

- **Definition**: Regulärer Gesetzgebungsprozess
- **Dauer**: 1-6 Monate
- **Anteil**: ~60-65% aller Gesetze
- **Prozess**: Ordentliche Lesungen, Ausschussberatungen, ggf. Vermittlungsverfahren

#### Langwierig (>180 Tage)

- **Definition**: Komplexe Reformvorhaben
- **Dauer**: >6 Monate
- **Anteil**: ~25-30% aller Gesetze
- **Gründe**: Kontroverse Themen, umfangreiche Anhörungen, Kompromissfindung

## Aktivitätsstatistiken

### Kategorisierung

Aktivitäten werden automatisch kategorisiert basierend auf ihrer Art:

**Gesetzgebung:**

- Beratung
- 1./2./3. Beratung
- Beschlussempfehlung
- Gegenstand der Beratung
- Schlussabstimmung

**Kontrolle:**

- Kleine Anfrage
- Große Anfrage
- Aktuelle Stunde
- Befragung der Bundesregierung
- Bericht
- Unterrichtung

**EU-Angelegenheiten:**

- Beratung (EU)
- Stellungnahme (EU)
- Subsidiaritätsprüfung

**Sonstige:**

- Alle anderen Aktivitätsarten

### Zeitliche Verteilung

**Berechnung der Aktivitäten pro Wahlperiode:**

```
SELECT
  wahlperiode,
  COUNT(*) as count
FROM aktivitaet
GROUP BY wahlperiode
ORDER BY wahlperiode
```

## Initiator-Statistiken

### Top Initiatoren

**Ranking-Kriterien:**

1. **Anzahl Initiativen**: Gesamtzahl eingebrachter Vorgänge
2. **Verkündete Gesetze**: Anzahl erfolgreicher Gesetzgebungen
3. **Erfolgsquote**: Verhältnis verkündete Gesetze zu Gesamtinitiativen

**Berechnung:**

```
SELECT
  initiative,
  COUNT(*) as count,
  SUM(CASE WHEN verkuendung.id IS NOT NULL THEN 1 ELSE 0 END) as enacted,
  ROUND(100.0 * enacted / count, 1) as successRate
FROM vorgang
LEFT JOIN vorgang_initiative ON vorgang_initiative.vorgang_id = vorgang.id
LEFT JOIN verkuendung ON verkuendung.vorgang_id = vorgang.id
WHERE vorgangstyp LIKE '%Gesetzgebung%'
GROUP BY initiative
ORDER BY count DESC
```

## Drill-Down Statistiken

### Nach Jahr

Bei der Jahresansicht (nach Drill-Down) werden Vorgänge nach dem Jahr ihrer **ersten Aktivität** gruppiert:

**Logik:**

```
SELECT
  strftime('%Y', MIN(aktivitaet.datum)) as year,
  COUNT(*) as total
FROM vorgang
JOIN aktivitaet_vorgangsbezug ON aktivitaet_vorgangsbezug.vorgang_id = vorgang.id
JOIN aktivitaet ON aktivitaet.id = aktivitaet_vorgangsbezug.aktivitaet_id
WHERE wahlperiode = ?
GROUP BY vorgang.id
```

**Wichtig**: Das Jahr bezieht sich auf den **Start** des Vorgangs (erste Aktivität), nicht auf die Verkündung.

## Performance-Indikatoren

### Drucksachen-Anzahl

Zeigt die Dokumentationsdichte eines Vorgangs.

**Berechnung:**

```
SELECT COUNT(*)
FROM drucksache_vorgangsbezug
WHERE vorgang_id = ?
```

**Interpretation**: Mehr Drucksachen können auf intensive parlamentarische Befassung hindeuten.

### Aktivitäten-Anzahl

Indikator für die Intensität der parlamentarischen Behandlung.

**Berechnung:**

```
SELECT COUNT(*)
FROM aktivitaet_vorgangsbezug
WHERE vorgang_id = ?
```

## Besonderheiten

### Mehrfachzuordnungen

- Aktivitäten können mehreren Vorgängen zugeordnet sein
- Drucksachen können mehrere Vorgänge betreffen
- Initiativen werden als separate Einträge gezählt

### Zeitliche Einordnung

- Vorgänge werden der Wahlperiode ihrer **ersten Aktivität** zugeordnet
- Datumsangaben beziehen sich auf UTC
- Fehlende Daten werden als NULL gehandhabt

### Aggregationen

- Statistiken werden zur Laufzeit berechnet (kein Caching)
- Große Datenmengen nutzen SQL-Aggregationen
- Indizes optimieren häufige Abfragen
