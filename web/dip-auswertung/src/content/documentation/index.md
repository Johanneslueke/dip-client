---
title: "Dokumentation"
description: "Übersicht über die DIP-Auswertungsplattform"
order: 1
slug: index
---

# DIP-Auswertungsplattform

Willkommen zur Dokumentation der DIP-Auswertungsplattform - einer umfassenden Analyseanwendung für die Datenbank des Dokumentations- und Informationssystems für Parlamentsmaterialien (DIP) des Deutschen Bundestages.

## Über diese Anwendung

Die DIP-Auswertungsplattform bietet tiefgreifende Einblicke in die parlamentarische Arbeit des Deutschen Bundestages von 1972 bis heute. Sie analysiert über **11.000 Gesetzgebungsverfahren**, **130.000 Aktivitäten** und **500.000 Drucksachen**.

## Hauptfunktionen

<br>

<div style="display: flex; gap: 2rem; flex-wrap: wrap;">

<div style="flex: 1; min-width: 250px;">

### 📊 Übersicht

Die Startseite bietet einen schnellen Überblick über die wichtigsten Kennzahlen:

- Gesamtzahl der Vorgänge, Vorgangstypen und Aktivitäten
- Parlamentarische Aktivität nach Kategorien
- Entwicklung über alle Wahlperioden

</div>

<div style="flex: 1; min-width: 250px;">

### ⚖️ Gesetzgebung

Detaillierte Analyse der Gesetzgebungsverfahren:

- Erfolgsquoten und durchschnittliche Dauer
- Geschwindigkeitsverteilung (Fast-Track, Normal, Langwierig)
- Top-Initiatoren von Gesetzesvorhaben
- Drill-Down nach Wahlperiode und Jahr

</div>
</div>

<hr>

- Erfolgsquote ist definiert als
  der Anteil der abgeschlossenen Gesetzgebungsverfahren, die erfolgreich verabschiedet wurden, im Verhältnis zur Gesamtzahl der abgeschlossenen Verfahren.
- Die Geschwindigkeitsverteilung definiert 3 Kategorien basierend auf der Verfahrensdauer:
  - **Fast-Track**: Verfahren, die in weniger als 1 Monaten abgeschlossen wurden
  - **Normal**: Verfahren mit einer Dauer zwischen 1 und 6 Monaten
  - **Langwierig**: Verfahren, die länger als 6 Monate dauerten

<div style="display: flex; gap: 2rem; flex-wrap: wrap;">

<div style="flex: 1; min-width: 250px;">

### 📝 Aktivitäten

Übersicht aller parlamentarischen Aktivitäten:

- Kategorisierung (Gesetzgebung, Kontrolle, EU-Angelegenheiten)
- Filterung nach Wahlperiode, Aktivitätsart und Zeitraum
- Detailansicht einzelner Aktivitäten mit Vorgangsbezug

</div>

<div style="flex: 1; min-width: 250px;">

### 📄 Vorgänge

Durchsuchbare Datenbank aller parlamentarischen Vorgänge:

- Filterung nach Typ, Initiative, Sachgebiet und Beratungsstand
- Detailansicht mit verknüpften Drucksachen und Aktivitäten
- Zeitliche Einordnung nach Wahlperiode

</div>
</div>

<div style="display: flex; gap: 2rem; flex-wrap: wrap;">
<div style="flex: 1; min-width: 250px;">

## Datenquelle

Alle Daten stammen aus der offiziellen DIP-API des Deutschen Bundestages. Die Datenbank wird regelmäßig synchronisiert und umfasst:

- **Wahlperioden**: 7 (1972) bis 21 (2025-heute)
- **Vorgänge**: Gesetzgebung, Große Anfragen, Kleine Anfragen, etc.
- **Aktivitäten**: Beratungen, Beschlüsse, Anfragen, etc.
- **Drucksachen**: Bundestagsdrucksachen mit PDF-Verlinkung

</div>

<div style="flex: 1; min-width: 250px;">

## Navigation

Nutzen Sie das Menü links, um durch die verschiedenen Bereiche der Dokumentation zu navigieren:

- **Datenmodell**: Verständnis der Datenbankstruktur
- **API**: Technische Dokumentation der Backend-Schnittstellen
- **Filter & Suche**: Effektive Nutzung der Filterfunktionen
- **Statistiken**: Erklärung der Berechnungen
- **Entwicklung**: Informationen für Entwickler

</div>
</div>

## Technologie-Stack

- **Frontend**: Angular 18+ mit Analog.js
- **Backend**: Nitro/H3 Server
- **Datenbank**: SQLite
- **Charts**: Apache ECharts
- **Styling**: Custom CSS
