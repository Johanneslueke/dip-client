# Visualisierungskonzept für DIP-Datenbank

## Übersicht

Empfehlungen zur Visualisierung der parlamentarischen Daten aus der DIP-Datenbank.

## 1. Dashboard-Struktur

### Hauptseiten

1. **Überblick (Landing Page)**

   - Key Metrics (Cards): Gesamtzahl Vorgänge, Gesetze, Erfolgsrate
   - Treemap: Vorgangstypen-Verteilung (57 Typen)
   - Timeline: Aktivität über alle Wahlperioden

2. **Gesetzgebungsanalyse**

   - Success Rate Trends (Line Chart)
   - Duration Distribution (Violin Plot)
   - Fast-track vs. Regular (Stacked Area)
   - Initiative Sources (Sankey Diagram)

3. **Parlamentarische Kontrolle**

   - Anfragen-Entwicklung (Stream Graph)
   - Top Fragesteller (Bar Chart Racing)
   - Antwortzeiten (Heatmap)

4. **Drucksachen & Aktivitäten**
   - Dokumenten-Flow (Sankey)
   - Aktivitätsarten (Radial Bar Chart)
   - Plenarprotokolle (Calendar Heatmap)

## 2. Empfohlene Visualisierungen

### A. Vorgangstypen (57 Typen)

#### Treemap - Hierarchische Verteilung

```
Fragen & Anfragen (70%)
├─ Fragestunde (28.39%)
├─ Schriftliche Frage (25.31%)
└─ Kleine Anfrage (11.44%)

Gesetzgebung (3.37%)
Anträge (4.48%)
...
```

**Tool:** D3.js Treemap oder ECharts Treemap
**Interaktivität:** Drill-down, Tooltips mit Details

#### Alternative: Sunburst Chart

- Konzentrische Kreise für Hierarchie
- Besser für tiefe Verschachtelungen

### B. Gesetzgebungsstatistiken

#### 1. Durchlaufzeiten - Violin Plot

```
Y-Achse: Tage bis Verkündung
X-Achse: Wahlperioden (18-21)
Farben: Fast-track (≤30d), Normal, Slow (>365d)
```

**Zeigt:**

- Median: 12 Tage (WP 21) vs. 133 Tage (WP 18)
- Ausreißer: 5 Gesetze >1 Jahr
- Verteilung: Extreme Konzentration in Fast-track

#### 2. Success Rate Timeline

```javascript
{
  type: 'line',
  data: {
    x: ['WP 7', 'WP 8', ..., 'WP 21'],
    y: [69.9%, 70.2%, ..., 83.3%]
  },
  annotations: [
    { x: 'WP 12', text: 'Daten-Gap' },
    { x: 'WP 18', text: 'Wende zu Fast-track' }
  ]
}
```

#### 3. Initiative Sources - Sankey Diagram

```
Bundesregierung (4,896) ──────────────┐
Fraktion SPD (942) ───────────────────┤
Fraktion CDU/CSU (542) ───────────────├──→ Verkündet (7,691)
Bayern (28) ──────────────────────────┤
...                                    │
                                       └──→ Gescheitert (3,322)
```

**Tool:** Plotly Sankey oder D3-Sankey
**Zeigt:** Erfolgsraten nach Initiator

### C. Aktivitätsarten (34 Typen)

#### Stream Graph - Zeitliche Entwicklung

```
Y-Achse: Anzahl Aktivitäten (gestapelt)
X-Achse: Jahre (1972-2025)
Farben: Kategorien
  - Blau: Anfragen & Antworten (56%)
  - Grün: Anträge (21%)
  - Orange: Reden (14%)
  - Rot: Gesetzgebung (2%)
```

**Zeigt:**

- Massive Zunahme Kleiner Anfragen seit 2000er
- Rückgang mündlicher Fragen
- Konstanz bei Gesetzgebung

#### Alternative: Radial Stacked Bar Chart

- Kreisförmig angeordnete Balken
- Jede Speiche = eine Aktivitätsart
- Gut für Vergleich vieler Kategorien

### D. Drucksachetypen (61 Typen)

#### Gesetzgebungsprozess - Process Flow

```
[Gesetzentwurf] → [Ausschuss] → [Beschlussempfehlung] → [Gesetzesbeschluss]
   15,566           58,973           14,472                6,119
                       ↓
              [Änderungsantrag]
                  4,658
```

**Tool:** Flowchart.js oder Mermaid
**Interaktivität:** Click → Details zum Dokumenttyp

### E. Plenarprotokolle (5,744)

#### Calendar Heatmap - Sitzungsfrequenz

```
Jahr ↓ | Jan Feb Mar Apr Mai Jun Jul Aug Sep Okt Nov Dez
─────────────────────────────────────────────────────────
2024   | █▓▒░░░░░░░░▒▓█ █▓▒░░░░░░░░▒▓█
2023   | █▓▒░░░░░░░░▒▓█ █▓▒░░░░░░░░▒▓█
...
```

**Zeigt:**

- Sitzungspausen (Juli/August, Dezember)
- Intensive Phasen vor Jahresende
- Wahlkampfzeiten

## 3. Interaktive Features

### Filter & Drill-Down

```javascript
Globale Filter:
- Wahlperiode (Multi-Select)
- Datumsbereich (Date Range Picker)
- Vorgangstyp (Dropdown mit Suche)
- Initiative (Autocomplete)

Drill-Down Hierarchie:
Vorgangstyp → Einzelvorgänge → Aktivitäten → Drucksachen
```

### Cross-Filtering

- Click auf WP 19 → Alle Charts filtern automatisch
- Brush & Link zwischen Charts
- Hover zeigt Details in allen verknüpften Charts

### Export-Funktionen

```javascript
- PNG/SVG: Statische Bilder für Reports
- PDF: Multi-Page Report mit allen Charts
- CSV/JSON: Rohdaten für externe Analyse
- Permalink: Teilen spezifischer Ansichten
```

## 4. Technologie-Stack Empfehlungen

### Option A: Observable Framework (Modern, Deklarativ)

```bash
cd /home/johannes/projects/api/dpi
npm create @observablehq/framework visualizations

# Vorteile:
# - Markdown + JavaScript
# - Live Data aus SQLite
# - Schnelle Iteration
# - Eingebautes Caching
```

**Beispiel Dashboard-Seite:**

```markdown
# Gesetzgebungsstatistik

\`\`\`js
const data = await FileAttachment("../dip.clean.db")
.sqlite()
.query("SELECT \* FROM vorgang WHERE vorgangstyp LIKE '%Gesetzgebung%'");
\`\`\`

\`\`\`js
Plot.plot({
marks: [
Plot.barY(data, {
x: "wahlperiode",
y: "count",
fill: "steelblue"
})
]
})
\`\`\`
```

### Option B: React + Recharts/Visx

```bash
cd /home/johannes/projects/api/dpi/web
npm install recharts visx @tanstack/react-query

# Vorteile:
# - Volle Kontrolle
# - Wiederverwendbare Komponenten
# - State Management
# - TypeScript Support
```

**Beispiel Komponente:**

```tsx
import { BarChart, Bar, XAxis, YAxis } from "recharts";

export function VorgangTypesChart({ data }) {
  return (
    <BarChart width={800} height={400} data={data}>
      <XAxis dataKey="vorgangstyp" />
      <YAxis />
      <Bar dataKey="count" fill="#8884d8" />
    </BarChart>
  );
}
```

### Option C: Python + Streamlit (Rapid Prototyping)

```bash
pip install streamlit plotly pandas

# Vorteile:
# - Schnellste Umsetzung
# - Gute für Data Scientists
# - Automatisches Layout
# - Built-in Widgets
```

**Beispiel App:**

```python
import streamlit as st
import plotly.express as px
import sqlite3

st.title("DIP Datenbank Analyse")

# Sidebar Filter
wp = st.multiselect("Wahlperiode", range(7, 22))

# Daten laden
conn = sqlite3.connect("dip.clean.db")
df = pd.read_sql(f"""
    SELECT vorgangstyp, COUNT(*) as count
    FROM vorgang
    WHERE wahlperiode IN ({','.join(map(str, wp))})
    GROUP BY vorgangstyp
""", conn)

# Visualisierung
fig = px.bar(df, x='vorgangstyp', y='count')
st.plotly_chart(fig)
```

### Option D: Apache Superset (Business Intelligence)

```bash
docker run -d -p 8088:8088 --name superset apache/superset

# Vorteile:
# - Keine Programmierung
# - Drag & Drop Interface
# - Multi-User, Permissions
# - SQL Lab für Explorative Analyse
```

## 5. Spezifische Visualisierungs-Beispiele

### Beispiel 1: "Fast-Track Explosion"

**Story:** 72.3% aller Gesetze in WP 18-21 wurden innerhalb 30 Tagen verabschiedet.

**Visualisierung:** Animated Bar Chart Race

```javascript
// Zeigt Entwicklung über Zeit
Jahre: 1972 ──────────────────────────────→ 2025
Fast:   ▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░█████
Normal: ████████████████████████░░░░░░░░░░░░
Slow:   ██████████████░░░░░░░░░░░░░░░░░░░░░
```

### Beispiel 2: "Kontrolle vs. Gesetzgebung"

**Story:** 56% aller Aktivitäten sind Anfragen, nur 2.4% Gesetzentwürfe.

**Visualisierung:** Proportional Area Chart

```
┌─────────────────────────────────────────┐
│ Anfragen & Antworten (56%)              │
│ ████████████████████████████            │
├─────────────────────────────────────────┤
│ Anträge (21%)                           │
│ ██████████                              │
├─────────────────────────────────────────┤
│ Reden (14%)                             │
│ ███████                                 │
├─────────────────────────────────────────┤
│ Gesetzgebung (2.4%)                     │
│ █                                       │
└─────────────────────────────────────────┘
```

### Beispiel 3: "Bundesversammlungen Timeline"

**Story:** Alle 17 Präsidentenwahlen seit 1949.

**Visualisierung:** Timeline mit Portraits

```
1949 ●─ Theodor Heuss
1954 ●─ Theodor Heuss
1959 ●─ Heinrich Lübke
...
2022 ●─ Frank-Walter Steinmeier
```

### Beispiel 4: "Verkündung Pattern"

**Story:** Meiste "Multi-Jahr" Gesetze sind schnell + späte Bekanntmachung.

**Visualisierung:** Scatter Plot mit Dual-Encoding

```
Y: Tage bis letzte Verkündung (2,691 max)
X: Tage bis erste Verkündung
Größe: Anzahl Verkündungen
Farbe: Gesetztyp

Muster sichtbar:
- Cluster bei (20, 2000) = schnell + späte Bekanntmachung
- Ausreißer bei (1613, 2279) = echte Langläufer
```

## 6. Dashboard-Layout Vorschlag

```
┌────────────────────────────────────────────────────────┐
│  DIP Datenbank - Parlamentarische Aktivität 1972-2025 │
├────────────────────────────────────────────────────────┤
│  Filter: [WP ▼] [Datum ▼] [Typ ▼]      Export: [⬇️]   │
├──────────────┬──────────────┬──────────────────────────┤
│ 327,273      │ 7,691        │ 70.1%                   │
│ Vorgänge     │ Gesetze      │ Erfolgsrate             │
├──────────────┴──────────────┴──────────────────────────┤
│                                                        │
│  [Treemap: Vorgangstypen - 57 Kategorien]             │
│                                                        │
├────────────────────────────────────────────────────────┤
│  [Timeline: Gesetzgebungsaktivität über Zeit]         │
├──────────────────┬─────────────────────────────────────┤
│                  │                                     │
│  [Pie: Success   │  [Bar: Top Initiatoren]            │
│   Rates by Init] │                                     │
│                  │                                     │
└──────────────────┴─────────────────────────────────────┘
```

## 7. Performance-Optimierungen

### Für große Datenmengen:

1. **Data Aggregation**

   ```sql
   -- Vorberechnete Aggregate-Tabellen
   CREATE TABLE aggregate_wp_stats AS
   SELECT wahlperiode, COUNT(*) as total, ...
   FROM vorgang GROUP BY wahlperiode;
   ```

2. **Lazy Loading**

   - Initial: Nur WP 18-21 laden
   - On-demand: Historische Daten bei Bedarf

3. **WebWorkers**

   - Datenverarbeitung im Background-Thread
   - UI bleibt responsive

4. **Virtual Scrolling**
   - Für lange Listen (z.B. alle Vorgänge)
   - Nur sichtbare Elemente rendern

## 8. Mobile Considerations

### Responsive Breakpoints:

```css
/* Desktop: Volle Dashboard-Ansicht */
@media (min-width: 1024px) {
  /* 3-Spalten-Layout */
}

/* Tablet: 2-Spalten */
@media (min-width: 768px) and (max-width: 1023px) {
}

/* Mobile: 1-Spalte, vereinfachte Charts */
@media (max-width: 767px) {
  /* Treemap → Simple Bar Chart */
  /* Multi-line → Single metric cards */
}
```

### Touch-Optimierungen:

- Größere Touch-Targets (min. 44x44px)
- Swipe für Chart-Navigation
- Pinch-to-Zoom für Details

## 9. Accessibility (A11Y)

### Checkliste:

- ✅ Farbkontrast ≥4.5:1 (WCAG AA)
- ✅ Keyboard Navigation (Tab, Arrow Keys)
- ✅ Screen Reader Labels (aria-label)
- ✅ Alternative Text für alle Charts
- ✅ Datendownload als Tabelle

### Beispiel:

```html
<svg role="img" aria-labelledby="chart-title">
  <title id="chart-title">
    Verteilung der Vorgangstypen: Fragestunden machen 28% aus
  </title>
  <!-- Chart content -->
</svg>
```

## 10. Nächste Schritte

### Phase 1: Prototyping (1 Woche)

1. Setup Observable Framework
2. 3-5 Key Visualisierungen erstellen
3. SQLite-Integration testen
4. Feedback einholen

### Phase 2: Core Dashboard (2-3 Wochen)

1. Vollständiges Layout implementieren
2. Alle Hauptvisualisierungen
3. Filter & Interaktivität
4. Mobile Optimierung

### Phase 3: Polish & Features (1-2 Wochen)

1. Animationen & Transitions
2. Export-Funktionen
3. Permalink-Sharing
4. Performance-Tuning

### Phase 4: Deployment

1. Static Site Generation
2. CDN Deployment
3. Analytics Integration
4. User Testing

## Ressourcen

### Lernmaterialien:

- Observable Plot: https://observablehq.com/plot/
- D3 Gallery: https://observablehq.com/@d3/gallery
- Data Visualization Catalogue: https://datavizcatalogue.com/

### Beispiel-Dashboards:

- Our World in Data: https://ourworldindata.org/
- FiveThirtyEight: https://fivethirtyeight.com/
- Bundestag Daten: https://www.bundestag.de/services/opendata

### Tools:

- Observable Framework: https://observablehq.com/framework/
- Plotly: https://plotly.com/javascript/
- Apache ECharts: https://echarts.apache.org/
- Streamlit: https://streamlit.io/
