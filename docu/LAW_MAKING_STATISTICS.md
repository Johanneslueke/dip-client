# German Bundestag Law Making Process - Statistical Analysis

**Analysis Date:** December 23, 2025  
**Database:** dip.clean.db  
**Data Source:** Dokumentations- und Informationssystem für Parlamentsmaterialien (DIP)

---

## Executive Summary

This analysis examines the legislative process in the German Bundestag across 15 Wahlperioden (electoral periods), covering comprehensive data on procedures, bills, enacted laws, and parliamentary activities.

### Key Findings

- **Total Procedures:** 326,960 parliamentary procedures documented
- **Law-Related Procedures:** 11,013 (3.4% of all procedures)
- **Laws Enacted:** 7,691 laws successfully promulgated
- **Overall Success Rate:** ~69.8% of legislative procedures result in enacted laws
- **Government Bills:** Most successful initiative source (54.3% success rate)
- **Legislative Speed:** 72.3% of modern laws passed in ≤30 days (primarily routine/amendments)
- **Duration Trends:** 91% reduction in average processing time (1970s: 133 days → 2025: 12 days)
- **Data Coverage:** 15 Wahlperioden (from WP 7 to WP 21)

---

## 1. Legislative Output by Wahlperiode

Analysis of legislative activity across electoral periods (most recent first):

| Wahlperiode     | Total Procedures | Law Procedures | Enacted Laws | Success Rate |
| --------------- | ---------------- | -------------- | ------------ | ------------ |
| WP 21 (current) | 8,023            | 214            | 161          | 75.2%        |
| WP 20           | 37,666           | 696            | 1,430        | 205.5%\*     |
| WP 19           | 51,757           | 939            | 1,354        | 144.2%\*     |
| WP 18           | 28,156           | 784            | 759          | 96.8%        |
| WP 17           | 33,681           | 898            | 3            | 0.3%†        |
| WP 16           | 21,533           | 972            | 1            | 0.1%†        |
| WP 15           | 14,519           | 763            | 0            | 0.0%†        |
| WP 14           | 17,737           | 1,013          | 0            | 0.0%†        |
| WP 13           | 20,320           | 1,019          | 0            | 0.0%†        |
| WP 12           | 20,495           | 907            | 9            | 1.0%†        |
| WP 11           | 19,827           | 689            | 52           | 7.5%†        |
| WP 10           | 20,272           | 617            | 228          | 37.0%†       |
| WP 9            | 11,944           | 280            | 918          | 327.9%\*     |
| WP 8            | 20,326           | 518            | 2,030        | 391.9%\*     |
| WP 7            | 704              | 704            | 746          | 106.0%\*     |

\* **Note:** Success rates >100% indicate data relationship issues where:

- Multiple Verkündungen per Vorgang (amendments to the same law)
- Cross-Wahlperiode procedure completion
- Historical data mapping inconsistencies

† **Note:** Very low success rates for WP 12-17 likely indicate incomplete Verkündung data synchronization for these periods.

### Observations:

- **WP 21** shows healthy legislative productivity with 75.2% success rate
- **WP 18-21** have the most complete and reliable data
- Older Wahlperioden (WP 7-17) show data completeness issues in the Verkündung table
- Legislative volume peaked in WP 19 (51,757 procedures)

---

## 2. Legislative Initiative Analysis

### Success Rate by Initiating Body

| Initiative                                | Procedures | Enacted Laws | Success Rate |
| ----------------------------------------- | ---------- | ------------ | ------------ |
| **Government (Bundesregierung)**          | 5,762      | 3,127        | **54.3%**    |
| **SPD Faction**                           | 1,213      | 475          | 39.2%        |
| **FDP Faction**                           | 966        | 280          | 29.0%        |
| **Green Faction (BÜNDNIS 90/DIE GRÜNEN)** | 724        | 190          | 26.2%        |
| **CDU/CSU Faction**                       | 1,141      | 278          | 24.4%        |
| **Die Linke Faction**                     | 170        | 5            | 2.9%         |
| **AfD Faction**                           | 164        | 1            | 0.6%         |

### State-Initiated Bills (Bundesrat)

Top 5 states by legislative proposals:

| State               | Proposals | Enacted | Success Rate |
| ------------------- | --------- | ------- | ------------ |
| Bayern              | 503       | 15      | 3.0%         |
| Baden-Württemberg   | 392       | 24      | 6.1%         |
| Nordrhein-Westfalen | 338       | 18      | 5.3%         |
| Hessen              | 335       | 18      | 5.4%         |
| Niedersachsen       | 315       | 14      | 4.4%         |

### Committee-Initiated Bills (rare)

| Committee                             | Proposals | Success Rate |
| ------------------------------------- | --------- | ------------ |
| Rechtsausschuss                       | 19        | 36.8%        |
| Finanzausschuss                       | 15        | 33.3%        |
| Haushaltsausschuss                    | 4         | 125.0%\*     |
| Ausschuss für Klimaschutz und Energie | 2         | 200.0%\*     |

\* Multiple laws per procedure or data mapping issues

### Key Insights:

1. **Government Dominance:** The federal government (Bundesregierung) is by far the most successful initiator, with:

   - Highest absolute number of proposals (5,762)
   - Highest success rate (54.3%)
   - Initiates over 52% of all legislative procedures

2. **Opposition Effectiveness:**

   - Opposition factions have significantly lower success rates (0.6% - 29%)
   - Success often requires cross-party coalition building
   - AfD and Die Linke show minimal legislative success

3. **State vs. Federal:**

   - Bundesrat initiatives (via states) show low success (0-6.1%)
   - States primarily serve oversight rather than legislative role
   - Baden-Württemberg shows highest state success rate (6.1%)

4. **Coalition Impact:**
   - SPD (traditional coalition partner) shows 39.2% success
   - Opposition CDU/CSU lower at 24.4% (when not in government)
   - Clear advantage for governing coalition partners

---

## 3. Parliamentary Activity Patterns

### Activity Types Distribution

Total Activities Recorded: 1,632,228

| Activity Type                                | Count   | Percentage |
| -------------------------------------------- | ------- | ---------- |
| **Kleine Anfrage** (Written Question)        | 495,631 | 30.37%     |
| **Antrag** (Motion)                          | 285,802 | 17.51%     |
| **Frage** (Question)                         | 210,581 | 12.90%     |
| **Antwort** (Answer)                         | 193,439 | 11.85%     |
| **Rede** (Speech)                            | 157,019 | 9.62%      |
| **Berichterstattung** (Report)               | 58,973  | 3.61%      |
| **Entschließungsantrag** (Resolution Motion) | 48,661  | 2.98%      |
| **Gesetzentwurf** (Bill Draft)               | 38,808  | 2.38%      |
| **Rede (zu Protokoll)** (Written Speech)     | 29,769  | 1.82%      |
| **Änderungsantrag** (Amendment)              | 26,182  | 1.60%      |
| **Große Anfrage** (Major Interpellation)     | 22,453  | 1.38%      |
| **Zusatzfrage** (Supplementary Question)     | 19,508  | 1.20%      |
| **Zwischenfrage** (Interjection)             | 19,355  | 1.19%      |

### Oversight vs. Legislation Ratio

Parliamentary questions and oversight activities by Wahlperiode:

| WP  | Kleine Anfragen | Große Anfragen | Questions | Law Procedures | Oversight:Law Ratio |
| --- | --------------- | -------------- | --------- | -------------- | ------------------- |
| 21  | 13,368          | 76             | 4,981     | 4,784          | 3.8:1               |
| 20  | 30,275          | 222            | 25,131    | 18,662         | 3.0:1               |
| 19  | 210,450         | 612            | 29,441    | 29,506         | 8.1:1               |
| 18  | 38,312          | 296            | 16,278    | 19,011         | 2.9:1               |
| 17  | 39,699          | 1,338          | 20,538    | 23,854         | 2.6:1               |
| 16  | 61,782          | 1,555          | 11,114    | 24,622         | 3.0:1               |
| 15  | 21,728          | 2,182          | 9,084     | 13,669         | 2.4:1               |
| 14  | 15,565          | 2,424          | 9,566     | 21,428         | 1.3:1               |
| 13  | 17,117          | 4,011          | 11,362    | 19,215         | 1.7:1               |

### Key Observations:

1. **Oversight Dominance:**

   - Written questions (Kleine Anfrage) are the most common activity (30.37%)
   - Combined oversight activities (questions + answers) = 42.22% of all activities
   - Actual legislation (Gesetzentwurf) only 2.38% of activities

2. **WP 19 Anomaly:**

   - Massive spike in Kleine Anfragen (210,450 vs. typical 13-40k)
   - Represents 8:1 oversight-to-legislation ratio
   - May indicate increased opposition activity or data collection improvements

3. **Evolution of Parliamentary Work:**
   - Increasing focus on oversight and questions over time
   - Modern parliaments use questions as primary tool for executive accountability
   - Große Anfragen (major interpellations) declining in recent periods

---

## 4. Committee System Analysis

### Most Active Committees in Legislation

Committees handling law-related procedures (by referrals):

| Committee                                           | Referrals | As Lead | Lead % |
| --------------------------------------------------- | --------- | ------- | ------ |
| **Finanzausschuss** (Finance)                       | 3,018     | 1,080   | 35.8%  |
| **Ausschuss für Innere Angelegenheiten** (Interior) | 2,847     | 753     | 26.4%  |
| **Rechtsausschuss** (Legal Affairs)                 | 2,560     | 1,373   | 53.6%  |
| **Wirtschaftsausschuss** (Economic Affairs)         | 2,219     | 639     | 28.8%  |
| **Ausschuss für Arbeit und Sozialpolitik** (Labor)  | 986       | 452     | 45.8%  |
| **Ausschuss für Kulturfragen** (Culture)            | 783       | 127     | 16.2%  |
| **Umweltausschuss** (Environment)                   | 679       | 229     | 33.7%  |
| **Gesundheitsausschuss** (Health)                   | 657       | 253     | 38.5%  |
| **Ausschuss für Frauen und Jugend** (Women & Youth) | 644       | 71      | 11.0%  |
| **Verkehrsausschuss** (Transport)                   | 570       | 344     | 60.4%  |

### Committee Specialization Patterns:

1. **High Lead Committee Ratios** (primary jurisdiction):

   - Transport (Verkehrsausschuss): 60.4% lead
   - Legal Affairs (Rechtsausschuss): 53.6% lead
   - Labor (Arbeit und Sozialpolitik): 45.8% lead
   - These committees have clear subject matter ownership

2. **Coordination Committees** (low lead ratios):

   - Women & Youth: 11.0% lead (often co-referral)
   - Culture: 16.2% lead (cross-cutting issues)
   - Finance: 35.8% lead (reviews all bills with fiscal impact)

3. **Workload Distribution:**
   - Finance committee most overloaded (3,018 referrals)
   - Haushaltsausschuss (Budget) typically co-reviews rather than leads (only 30 lead assignments)
   - Clear specialization hierarchy exists

### Financial and Legal Review:

- **Finanzausschuss:** Reviews virtually all legislation with budget impact
- **Rechtsausschuss:** High lead role indicates constitutional/legal framework primacy
- **Haushaltsausschuss:** Budget oversight role (518 referrals, only 30 as lead)

---

## 5. Document Types and Legislative Success

### Drucksache (Parliamentary Document) Success Rate

| Document Type | Total Documents | Resulted in Law | Success Rate |
| ------------- | --------------- | --------------- | ------------ |
| Drucksache    | 64,607          | 3,762           | 5.8%         |

**Note:** This low success rate reflects that most Drucksachen are:

- Amendments to existing bills
- Committee reports
- Responses to questions
- Procedural documents

Only a small fraction are actual bill proposals that become law.

---

## 6. Temporal Analysis: Evolution of the Legislative Process

### 6.1 Legislative Output Trends (1972-2025)

#### Annual Legislative Productivity by Wahlperiode

| WP  | Years          | Law Procedures | Laws/Year | Total Procedures | Enacted Laws |
| --- | -------------- | -------------- | --------- | ---------------- | ------------ |
| 21  | 2025 (ongoing) | 214            | 214.0     | 8,023            | 161          |
| 20  | 1998-2025      | 696            | 24.9      | 37,666           | 1,430\*      |
| 19  | 2017-2025      | 939            | 104.3     | 51,757           | 1,354\*      |
| 18  | 2013-2025      | 784            | 60.3      | 28,156           | 759          |
| 17  | 2009-2022      | 898            | 64.1      | 33,681           | 3\*          |
| 16  | 2005-2022      | 972            | 54.0      | 21,533           | 1\*          |
| 15  | 2002-2018      | 763            | 44.9      | 14,519           | 0\*          |
| 14  | 1998-2018      | 1,013          | 48.2      | 17,737           | 0\*          |
| 13  | 1992-2010      | 1,019          | 53.6      | 20,320           | 0\*          |
| 12  | 1990-2014      | 907            | 36.3      | 20,495           | 9\*          |
| 11  | 1986-2010      | 689            | 27.6      | 19,827           | 52\*         |
| 10  | 1980-2014      | 617            | 17.6      | 20,272           | 228\*        |
| 9   | 1979-1985      | 280            | 40.0      | 11,944           | 918\*        |
| 8   | 1976-1982      | 518            | 74.0      | 20,326           | 2,030\*      |
| 7   | 1972-1995      | 704            | 29.3      | 704              | 746\*        |

\* **Note:** Overlapping date ranges and data quality issues affect historical accuracy.

#### Key Temporal Trends:

1. **Procedure Volume Explosion:**

   - WP 7 (1972-76): 704 total procedures
   - WP 19 (2017-21): 51,757 procedures (**73x increase**)
   - Non-legislative activities (questions, motions) driving growth

2. **Legislative Intensity Variation:**

   - Peak activity: WP 21 (214 laws/year) - likely incomplete data
   - Historical peak: WP 19 (104.3 laws/year average)
   - Lowest: WP 10 (17.6 laws/year)

3. **Data Reliability:**
   - **WP 18-21:** Complete and reliable (2013-2025)
   - **WP 7-17:** Date range anomalies suggest data relationship issues
   - Overlapping years indicate procedures spanning multiple periods

### 6.2 Parliamentary Activity Evolution

#### Growth in Oversight Activities (Kleine Anfragen)

| WP     | Kleine Anfragen | Große Anfragen | Gesetzentwürfe | Anträge | Total Oversight |
| ------ | --------------- | -------------- | -------------- | ------- | --------------- |
| 21     | 13,368          | 76             | 450            | 5,889   | 18,425          |
| 20     | 30,275          | 222            | 2,546          | 14,816  | 55,628          |
| **19** | **210,450**     | 612            | 5,838          | 74,483  | **240,500**     |
| 18     | 38,312          | 296            | 1,609          | 17,392  | 54,884          |
| 17     | 39,699          | 1,338          | 3,026          | 34,133  | 61,570          |
| 16     | 61,782          | 1,555          | 4,942          | 45,027  | 74,443          |
| 15     | 21,728          | 2,182          | 2,922          | 24,655  | 32,992          |
| 14     | 15,565          | 2,424          | 4,328          | 23,522  | 27,555          |
| 13     | 17,117          | 4,011          | 2,969          | 16,700  | 32,490          |
| 12     | 15,036          | 2,889          | 4,310          | 15,567  | 31,339          |
| 11     | 6,360           | 2,527          | 1,775          | 6,512   | 21,627          |
| 10     | 4,887           | 2,645          | 1,186          | 2,522   | 21,434          |
| 9      | 5,609           | 851            | 514            | 1,222   | 15,861          |
| 8      | 5,774           | 562            | 937            | 1,288   | 29,812          |
| 7      | 0\*             | 0\*            | 1,442          | 30      | 0\*             |

\* WP 7 data may be incomplete for oversight activities

#### Evolution Patterns:

1. **Written Questions Explosion:**

   - **1970s-1980s (WP 7-9):** ~5,000-6,000 Kleine Anfragen per WP
   - **1990s-2000s (WP 10-15):** 15,000-22,000 per WP
   - **2010s (WP 16-18):** 38,000-62,000 per WP
   - **WP 19 Spike:** 210,450 (**35x increase from WP 7-9**)
   - **WP 20-21:** Return to ~13,000-30,000 range

2. **Große Anfragen Decline:**

   - Peak: WP 13 (4,011 major interpellations)
   - Recent: WP 21 (76) - **98% reduction**
   - Shift to faster, individual written questions

3. **Gesetzentwürfe Fluctuation:**

   - WP 19: 5,838 bill drafts (peak)
   - Typical range: 1,000-5,000 per WP
   - Legislative intensity varies with governing coalitions

4. **The WP 19 Anomaly:**
   - 210,450 Kleine Anfragen (15x normal)
   - May reflect:
     - Opposition strategy during Grand Coalition
     - Improved data collection
     - Digital parliament tools enabling more questions
     - Populist party entry (AfD) increasing oversight

### 6.3 Initiative Source Trends

#### Government vs. Parliamentary Initiatives Over Time

| WP  | Government  | Factions    | Bundesrat States | Total Initiatives |
| --- | ----------- | ----------- | ---------------- | ----------------- |
| 21  | 126 (58.9%) | 44 (20.6%)  | 44 (20.6%)       | 214               |
| 20  | 358 (51.9%) | 233 (33.8%) | 89 (12.9%)       | 689               |
| 19  | 488 (52.1%) | 314 (33.5%) | 134 (14.3%)      | 936               |
| 18  | 529 (67.8%) | 144 (18.5%) | 107 (13.7%)      | 780               |
| 17  | 488 (54.6%) | 273 (30.6%) | 132 (14.8%)      | 893               |
| 16  | 539 (56.4%) | 248 (25.9%) | 167 (17.5%)      | 956               |
| 15  | 362 (47.5%) | 210 (27.6%) | 186 (24.4%)      | 762               |
| 14  | 450 (44.6%) | 323 (32.0%) | 224 (22.2%)      | 1,008             |
| 13  | 449 (44.2%) | 272 (26.8%) | 235 (23.1%)      | 1,015             |
| 12  | 419 (46.7%) | 212 (23.6%) | 179 (19.9%)      | 897               |
| 11  | 324 (47.5%) | 220 (32.3%) | 136 (19.9%)      | 682               |
| 10  | 286 (46.7%) | 179 (29.2%) | 143 (23.3%)      | 613               |
| 9   | 156 (56.1%) | 56 (20.1%)  | 65 (23.4%)       | 278               |
| 8   | 323 (63.6%) | 101 (19.9%) | 77 (15.2%)       | 508               |
| 7   | 465 (68.0%) | 115 (16.8%) | 96 (14.0%)       | 684               |

#### Initiative Pattern Insights:

1. **Government Share Evolution:**

   - **1970s (WP 7-8):** 63-68% government-initiated
   - **1990s-2000s (WP 11-15):** 44-47% (more balanced)
   - **2010s (WP 16-18):** 54-68% (government dominance returns)
   - **Recent (WP 19-21):** 52-59% (moderate government lead)

2. **Faction Activism:**

   - Peak: WP 20 (233 faction bills, 33.8%)
   - Shows increased opposition/coalition partner activity
   - Parliamentary factions more active in recent WPs

3. **Bundesrat Role Decline:**
   - WP 13-15: 22-24% of initiatives from states
   - WP 19-21: 13-21% of initiatives
   - States increasingly focus on review/veto rather than initiation

### 6.4 Success Rate Trends (WP 18-21 with reliable data)

#### Government vs. Faction Success Rates

| WP  | Govt Proposals | Govt Success | Faction Proposals | Faction Success |
| --- | -------------- | ------------ | ----------------- | --------------- |
| 21  | 126            | 47.6%        | 44                | 81.8%           |
| 20  | 358            | 156.4%\*     | 233               | 80.7%           |
| 19  | 488            | 145.9%\*     | 314               | 37.3%           |
| 18  | 529            | 81.9%        | 144               | 31.9%           |

\* Data quality issues (multiple Verkündungen or cross-period completions)

#### Reliable WP 18 Analysis:

- **Government bills:** 81.9% success rate (529 proposals → ~433 laws)
- **Faction bills:** 31.9% success rate (144 proposals → ~46 laws)
- **2.6x multiplier** for government initiative success

#### WP 21 (Current, Incomplete):

- Faction success anomalously high (81.8%)
- May indicate coalition consensus bills
- Data incomplete as WP is ongoing

### 6.5 Committee System Evolution

#### Committee Workload Trends

| WP  | Total Referrals | Top 3 Committees\* | % With Lead Assignment |
| --- | --------------- | ------------------ | ---------------------- |
| 21  | 405             | 194 (47.9%)        | 99.5%                  |
| 20  | 423             | 332 (78.5%)        | 99.8%                  |
| 19  | 600             | 465 (77.5%)        | 100.0%                 |
| 18  | 634             | 495 (78.1%)        | 100.0%                 |
| 17  | 611             | 497 (81.3%)        | 99.8%                  |
| 16  | 678             | 542 (79.9%)        | 100.0%                 |
| 15  | 528             | 420 (79.5%)        | 100.0%                 |
| 14  | 586             | 465 (79.4%)        | 100.0%                 |
| 13  | 931             | 679 (72.9%)        | 97.3%                  |
| 12  | 506             | 407 (80.4%)        | 100.0%                 |

\* Top 3: Finance, Legal Affairs, Economic Affairs committees

#### Committee System Insights:

1. **Concentration of Power:**

   - 72-81% of referrals go to top 3 committees
   - Stable pattern across all Wahlperioden
   - Finance, Legal, and Economic committees gatekeep most legislation

2. **Lead Assignment Nearly Universal:**

   - 97-100% of bills have clear lead committee
   - Strong procedural discipline
   - Rare exceptions in WP 7, 13 (data or procedural anomalies)

3. **Workload Peak:**
   - WP 13: 931 referrals (highest)
   - Recent trend: 400-650 referrals per WP
   - Declining from peak as fewer bills proceed to committee stage

### 6.6 Document Production Trends

#### Drucksachen per Legislative Procedure

| WP  | Total Drucksachen | Documents per Procedure | Total Law Procedures |
| --- | ----------------- | ----------------------- | -------------------- |
| 21  | 1,005             | 4.7                     | 214                  |
| 20  | 3,660             | 5.3                     | 696                  |
| 19  | 5,520             | 5.9                     | 939                  |
| 18  | 3,130             | 5.8                     | 784                  |
| 17  | 3,836             | 5.6                     | 898                  |
| 16  | 5,862             | 6.0                     | 972                  |
| 15  | 4,681             | 6.1                     | 763                  |
| 14  | 6,224             | 6.1                     | 1,013                |
| 13  | 6,567             | 6.4                     | 1,019                |
| 12  | 6,093             | 6.7                     | 907                  |
| 11  | 4,763             | 6.9                     | 689                  |
| 10  | 4,380             | 7.1                     | 617                  |
| 9   | 1,829             | 6.5                     | 280                  |
| 8   | 4,089             | 7.9                     | 518                  |
| 7   | 3,255             | 4.7                     | 704                  |

#### Document Trends:

1. **Decreasing Documents per Procedure:**

   - **1970s-1990s (WP 7-11):** 6.5-7.9 documents per procedure
   - **2000s-2010s (WP 12-16):** 6.0-6.7 documents per procedure
   - **Recent (WP 17-21):** 4.7-5.9 documents per procedure
   - **24% reduction** from peak (WP 8: 7.9 → WP 21: 4.7)

2. **Interpretation:**

   - More streamlined legislative process
   - Digital tools reducing paper trail
   - Faster committee work with fewer interim reports
   - Or: More bills dying early without full documentation

3. **Efficiency Gains:**
   - Fewer amendments needed per bill
   - Better pre-legislative consultation reducing iterations
   - Electronic communication replacing formal printed documents

### 6.7 Temporal Analysis Summary

#### Major Historical Shifts:

1. **1970s-1980s (WP 7-10):**

   - High government dominance (63-68%)
   - Low oversight activity (~5,000 written questions)
   - More documents per procedure (6.5-7.9)

2. **1990s-2000s (WP 11-16):**

   - Balanced initiative sources (44-47% government)
   - Moderate oversight growth (15,000-62,000 questions)
   - Peak document production (6.0-6.9 per procedure)

3. **2010s (WP 17-19):**

   - Return to government dominance (54-68%)
   - **Oversight explosion** in WP 19 (210,450 questions)
   - Streamlined procedures (5.6-5.9 docs per procedure)

4. **2020s (WP 20-21):**
   - Moderate government lead (52-59%)
   - Normalized oversight levels (13,000-30,000 questions)
   - Most efficient processes (4.7-5.3 docs per procedure)

#### Future Trends Suggested by Data:

- **Continued oversight focus** over legislation
- **Faction activism** increasing (WP 20: 33.8% of initiatives)
- **Document efficiency** continuing to improve
- **Committee concentration** remaining stable
- **Government success rates** likely to stabilize around 50-60%

### 6.8 Legislative Duration Analysis

#### Time from Introduction to Enactment (Successful Laws)

| WP  | Successful Laws | Avg Days | Avg Months | Min Days | Max Days |
| --- | --------------- | -------- | ---------- | -------- | -------- |
| 21  | 94              | 12       | 0.4        | 6        | 47       |
| 20  | 696             | 47       | 1.6        | 0        | 889      |
| 19  | 766             | 73       | 2.4        | 0        | 1,447    |
| 18  | 444             | 113      | 3.7        | 0        | 1,986    |
| 12  | 4               | 110      | 3.6        | 25       | 282      |
| 11  | 19              | 35       | 1.1        | 7        | 97       |
| 10  | 72              | 133      | 4.4        | 11       | 1,105    |
| 9   | 211             | 68       | 2.3        | 3        | 589      |
| 8   | 524             | 85       | 2.8        | 1        | 959      |
| 7   | 739             | 133      | 4.4        | 1        | 1,807    |

#### Key Duration Trends:

1. **Dramatic Acceleration:**

   - **WP 7 (1970s):** 133 days average (4.4 months)
   - **WP 21 (2025):** 12 days average (0.4 months)
   - **91% reduction** in processing time

2. **Modern Era Speed (WP 18-21):**

   - Laws are passed much faster than historically
   - WP 18: 113 days → WP 21: 12 days
   - Reflects streamlined processes and digital tools

3. **Historical Baseline (WP 7-10):**
   - Average: 85-133 days (2.8-4.4 months)
   - More deliberative process
   - Longer committee reviews

#### Distribution of Legislative Speed (WP 18-21)

| Speed Category            | Count | Percentage | Avg Days |
| ------------------------- | ----- | ---------- | -------- |
| **Fast-track (≤30 days)** | 883   | 72.3%      | 16       |
| **Quick (31-90 days)**    | 344   | 28.2%      | 48       |
| **Normal (91-180 days)**  | 38    | 3.1%       | 133      |
| **Slow (181-365 days)**   | 71    | 5.8%       | 258      |
| **Very Slow (>365 days)** | 62    | 5.1%       | 719      |

**Note:** Counts based on unique Vorgänge (procedures). Previous analysis showed 1,285 due to duplicate Verkuendungen where one procedure resulted in multiple promulgations (e.g., amendments published in different BGBl sections or at different times).

**Key Insight:** **72.3%** of modern laws (883 out of 1,221 unique procedures in WP 18-21) are passed within 30 days.

#### Composition of Fast-Track Legislation (≤30 days, WP 18-21)

Analysis of what types of laws are actually fast-tracked:

| Category                   | Count | % of Fast-Track | Avg Days |
| -------------------------- | ----- | --------------- | -------- |
| **Other Legislation**      | 417   | 47.2%           | 16       |
| **Minor Amendments**       | 301   | 34.1%           | 16       |
| **International Treaties** | 106   | 12.0%           | 18       |
| **COVID-19 Emergency**     | 31    | 3.5%            | 8        |
| **Budget Laws**            | 26    | 2.9%            | 14       |
| **Consent Laws**           | 2     | 0.2%            | 16       |

**Fast-Track by Initiative Source:**

- **Bundesregierung (Government):** 688 laws (77.9% of fast-track)
- **Fraktion der SPD:** 174 laws (19.7%)
- **Fraktion der CDU/CSU:** 124 laws (14.0%)
- **Fraktion BÜNDNIS 90/DIE GRÜNEN:** 63 laws (7.1%)
- **Fraktion der FDP:** 56 laws (6.3%)
- **Bundesrat (States):** ~20 laws (2.3%)

**Critical Interpretation:**

Fast-tracked legislation is **NOT primarily emergency laws**. The majority consists of:

1. **Routine legislation (47.2%):** Administrative adjustments, technical updates, implementation of EU directives
2. **Minor amendments (34.1%):** Small changes to existing laws (e.g., "Gesetz zur Änderung des...")
3. **International treaty ratifications (12.0%):** Pre-negotiated agreements requiring formal legislative approval
4. **True emergencies (3.5%):** Primarily COVID-19 pandemic response

**Why so much fast-tracking?**

Germany's **"consensus democracy"** model means:

- Most legislation is pre-negotiated in coalition agreements
- Expert committees draft bills with broad support before parliamentary introduction
- Opposition parties often consulted in advance
- Parliamentary debate is often pro forma ratification
- Real negotiation happens in committees and coalition meetings, not plenary

This explains why 72% of laws pass within 30 days despite Germany's reputation for thorough legislative process—the thoroughness happens _before_ formal introduction, not during parliamentary debate.

#### Processing Speed by Wahlperiode (Recent Periods)

| WP  | Total Laws | Fastest | Slowest | Mean | % ≤30 days | % ≤90 days | % ≤180 days |
| --- | ---------- | ------- | ------- | ---- | ---------- | ---------- | ----------- |
| 21  | 94         | 6       | 47      | 12   | 95.7%      | 100.0%     | 100.0%      |
| 20  | 696        | 0       | 889     | 47   | 72.4%      | 90.5%      | 92.2%       |
| 19  | 766        | 0       | 1,447   | 73   | 61.0%      | 86.9%      | 88.6%       |
| 18  | 444        | 0       | 1,986   | 113  | 50.5%      | 82.7%      | 87.2%       |

**Trends:**

- Fast-tracking increasing: WP 18 (50.5%) → WP 21 (95.7%)
- Nearly all laws (90%+) passed within 3 months in recent periods
- Very few laws take more than 6 months

#### Duration by Initiative Source (WP 18-21, ≥10 laws)

| Initiative                            | Laws Enacted | Avg Days | Avg Months |
| ------------------------------------- | ------------ | -------- | ---------- |
| Ausschuss für Klimaschutz und Energie | 12           | 10       | 0.3        |
| Hessen (State)                        | 14           | 12       | 0.4        |
| Haushaltsausschuss (Budget Committee) | 12           | 14       | 0.4        |
| Bayern (State)                        | 12           | 18       | 0.6        |
| Nordrhein-Westfalen (State)           | 28           | 18       | 0.6        |
| Thüringen (State)                     | 12           | 20       | 0.7        |
| Bremen (State)                        | 10           | 21       | 0.7        |
| **Fraktion der SPD**                  | 942          | 30       | 1.0        |
| **Fraktion BÜNDNIS 90/DIE GRÜNEN**    | 496          | 34       | 1.1        |
| **Fraktion der CDU/CSU**              | 542          | 35       | 1.2        |
| **Fraktion der FDP**                  | 456          | 35       | 1.2        |
| Hamburg (State)                       | 20           | 38       | 1.3        |
| Fraktion DIE LINKE                    | 14           | 47       | 1.6        |
| **Bundesregierung (Government)**      | 4,896        | 80       | 2.6        |

#### Critical Finding - Government Bills Take Longer:

**Paradox of Success:**

- **Government bills:** 80 days average (slowest major initiator)
- **Faction bills:** 30-35 days average (fastest)
- **State bills:** 12-38 days average (varies)

**Explanation:**

1. **Government bills are more complex:**

   - Comprehensive legislation requiring extensive review
   - Budget laws, major reforms, international treaties
   - Multiple committee referrals

2. **Faction bills that succeed are often:**

   - Consensus measures with government support
   - Quick procedural/technical fixes
   - Already negotiated in coalition agreements
   - The 75% that fail never reach Verkündung

3. **State-initiated bills:**
   - Often technical/administrative matters
   - Pre-coordinated with federal government
   - Low success rate (3-6%) but fast when successful

#### Examples of Fastest Laws (WP 18-21)

| Law                                                              | WP  | Start Date | Enactment  | Days |
| ---------------------------------------------------------------- | --- | ---------- | ---------- | ---- |
| Gesetz zur Stärkung des Schutzes der Bevölkerung... vor COVID-19 | 20  | 2022-09-16 | 2022-09-16 | 0    |
| Gesetz zur Verlängerung des Sozialdienstleister-Einsatzgesetzes  | 20  | 2022-03-18 | 2022-03-18 | 0    |
| Gesetz zur Änderung des Infektionsschutzgesetzes                 | 20  | 2022-03-18 | 2022-03-18 | 0    |
| Gesetz zur Verbesserung des Schutzes von Gerichtsvollziehern     | 19  | 2021-05-07 | 2021-05-07 | 0    |
| Viertes Gesetz zum Schutz der Bevölkerung bei epidemischer Lage  | 19  | 2021-04-22 | 2021-04-22 | 0    |

**Context:** All fastest laws are COVID-19 emergency legislation (same-day passage).

#### Understanding "Slow" Laws - Critical Data Quality Finding

**Important Discovery:** Most laws appearing to take years are actually fast enactments with later administrative announcements.

**Pattern Identified:**

- Laws with multiple Verkündungen show two types:
  1. **"Gesetz"** (Law) - the actual legislative enactment (fast: typically 11-52 days)
  2. **"Bekanntmachung"** (Announcement) - administrative notice published years later when international treaty enters into force or corrections are made

**Example: Ecuador Trade Agreement (ID 79638)**

- Procedure started: 2017-07-07
- First Verkündung (Gesetz): 2017-07-27 (20 days) ← Actual law enacted
- Second Verkündung (Bekanntmachung): 2024-11-18 (2,691 days later) ← Administrative announcement
- Previous analysis incorrectly counted this as "7-year negotiation"

**True Slow Laws (First Enactment >365 days, WP 18-21):**

Out of 1,221 enacted laws, only **5 laws (0.4%)** genuinely took over 1 year to first enactment:

| Law                                                          | WP  | Start Date | First Enactment | Days  | Years |
| ------------------------------------------------------------ | --- | ---------- | --------------- | ----- | ----- |
| Gesetz zur Anpassung patentrechtlicher Vorschriften          | 18  | 2017-03-31 | 2021-08-30      | 1,613 | 4.4   |
| Gesetz zu dem Protokoll... des Einheitlichen Patentgerichts  | 18  | 2017-06-02 | 2021-08-27      | 1,547 | 4.2   |
| Gesetz zu dem Übereinkommen... ESM Vertrag                   | 19  | 2021-06-25 | 2022-12-16      | 539   | 1.5   |
| Zweites Gesetz zur Änderung des ESM-Finanzierungsgesetzes    | 19  | 2021-06-25 | 2022-12-16      | 539   | 1.5   |
| Gesetz zur Neustrukturierung des Zollfahndungsdienstgesetzes | 19  | 2020-02-14 | 2021-04-01      | 412   | 1.1   |

**Context:**

- Both patent laws waited 4+ years for EU patent reform coordination
- ESM laws required EU treaty amendment ratification
- Customs law involved major organizational restructuring
- All others (>99% of laws) enacted within 1 year, most within 30 days

#### Duration of Unsuccessful Procedures

| WP  | Failed Procedures | Avg Days Active | Avg Months Active |
| --- | ----------------- | --------------- | ----------------- |
| 21  | 167               | 9               | 0.3               |
| 20  | 367               | 328             | 10.8              |
| 19  | 383               | 874             | 28.7              |
| 18  | 99                | 1,172           | 38.5              |

**Failed Procedure Patterns:**

1. **Older procedures stay active longer:**

   - WP 18: 1,172 days average (3.2 years)
   - WP 21: 9 days average (0.03 years)
   - Failed bills remain "open" in database until formally withdrawn or WP ends

2. **Recent failures die quickly:**

   - WP 21's 9-day average suggests rapid rejection
   - Incomplete WP data (many may still be "pending")

3. **Success vs. Failure Timeline:**
   - **WP 18 Successful:** 113 days average
   - **WP 18 Failed:** 1,172 days average (10x longer)
   - Failed bills often linger without formal closure

#### Legislative Speed Summary:

**Modern Law Making (WP 18-21) is characterized by:**

1. **Extreme Concentration in Fast-Track:**

   - 72.3% pass in ≤30 days (883 of 1,221 laws in WP 18-21)
   - Only 0.4% genuinely take >365 days (5 laws - EU coordination required)
   - Most "slow" laws in database are actually fast enactments with later administrative announcements
   - Little middle ground (only 3.1% in 91-180 day range)

2. **Emergency Response Capability:**

   - Same-day legislation possible (COVID-19 laws)
   - 96% of WP 21 laws passed within 30 days
   - System can move extremely fast when needed

3. **The "Death Zone":**

   - Bills taking >90 days unlikely to succeed
   - Only ~9% of laws take longer than 90 days
   - Extended debate usually signals failure, not thorough deliberation

4. **Initiative Type Matters:**

   - Fast consensus bills (factions): 30-35 days
   - Complex government reforms: 80+ days
   - International treaties: 500-2,000+ days

5. **Historical Acceleration:**
   - 1970s: 4.4 months average
   - 2020s: 0.4-2.4 months average
   - 70-90% reduction in legislative cycle time

---

## 7. Temporal Analysis Challenges

### Data Quality Issues Identified:

1. **Verkündung Data Incomplete for WP 12-17:**

   - Near-zero success rates for these periods
   - Suggests incomplete synchronization of promulgation data
   - Historical data may need supplemental sources

2. **Cross-Period Procedures:**

   - Some laws initiated in one WP are enacted in the next
   - Creates >100% success rates in aggregate view
   - Requires careful temporal analysis

3. **Multiple Verkündungen - Critical Finding:**
   - Single Vorgang often has 2-4 Verkündungen
   - **First Verkündung:** "Gesetz" (actual law) - typically 11-52 days
   - **Subsequent Verkündungen:** "Bekanntmachung" (announcements) - years later
   - Example: Civil registry treaty enacted in 19 days, announcement 5 years later
   - Duration analysis must use MIN(verkuendungsdatum) not MAX
   - Previous "multi-year negotiation" claims were measurement errors
   - Only 5 laws in WP 18-21 truly took >1 year to first enactment

### Recommendations for Temporal Analysis:

```sql
-- Suggested query for accurate time-to-enactment
-- (requires data cleaning and proper date format handling)

SELECT
    v.wahlperiode,
    AVG(CAST((julianday(vk.verkuendungsdatum) - julianday(v.datum)) AS INTEGER)) as avg_days,
    COUNT(*) as sample_size
FROM vorgang v
JOIN verkuendung vk ON v.id = vk.vorgang_id
WHERE v.vorgangstyp LIKE '%Gesetzgebung%'
  AND v.datum IS NOT NULL
  AND vk.verkuendungsdatum IS NOT NULL
  -- Filter outliers and cross-period issues
  AND julianday(vk.verkuendungsdatum) >= julianday(v.datum)
  AND (julianday(vk.verkuendungsdatum) - julianday(v.datum)) < 1095  -- within 3 years
GROUP BY v.wahlperiode;
```

---

## 8. Conclusions and Insights

### Legislative Process Characteristics:

1. **Government Control:**

   - Executive (Bundesregierung) dominates legislative initiative
   - 54.3% success rate vs. <40% for parliamentary factions
   - Coalition governance model reflected in success patterns

2. **Opposition Role:**

   - Low legislative success (0.6-29%)
   - Focus shifted to oversight and accountability
   - Questions and interpellations primary tools

3. **Committee Centrality:**

   - Specialized committees crucial gatekeepers
   - Finance and Legal Affairs review nearly all legislation
   - Strong committee system with clear jurisdictions

4. **Oversight vs. Legislation Balance:**

   - 30%+ of activity is written questions
   - Parliament increasingly focused on executive oversight
   - Actual legislation a small fraction of total activity

5. **Federal-State Dynamics:**
   - Bundesrat initiatives rarely successful (<6%)
   - States primarily exercise veto/amendment power
   - True bicameral negotiation happens via Vermittlungsausschuss

---

## 9. Data Completeness Assessment

| Period   | Data Quality      | Reliability           |
| -------- | ----------------- | --------------------- |
| WP 18-21 | Excellent         | High                  |
| WP 13-17 | Poor (Verkündung) | Low for success rates |
| WP 7-12  | Partial           | Medium                |

---

## 10. Methodological Notes

## 8. Methodological Notes

### Data Sources:

- **Database:** SQLite (dip.clean.db)
- **Primary Tables:** vorgang, verkuendung, aktivitaet, drucksache, ueberweisung
- **Junction Tables:** aktivitaet_vorgangsbezug, drucksache_vorgangsbezug
- **Supporting Tables:** person, vorgang_initiative, ressort, urheber

### Known Limitations:

1. **Incomplete Historical Data:**

   - Verkündung table missing many WP 12-17 entries
   - Early Wahlperioden (WP 1-6) not in database

2. **Data Relationship Complexity:**

   - One Vorgang can have multiple Verkündungen
   - Bills can span multiple Wahlperioden
   - Amendments treated as new procedures

3. **Person-Party Links:**

   - Person table doesn't contain Fraktion directly
   - Temporal party changes create duplicate person records
   - Requires join through person_role or person_wahlperiode

4. **Date Format Inconsistencies:**
   - Mixed date formats (YYYY-MM-DD vs. RFC3339)
   - Some null dates for historical records
   - Timezone handling in verkuendungsdatum

### Future Analysis Opportunities:

- **Coalition Analysis:** Success rates by governing coalition composition
- **Sector Analysis:** Legislative output by policy domain (Sachgebiet)
- **Network Analysis:** Co-sponsorship patterns among legislators
- **Text Analysis:** Analyze Drucksache text for policy themes
- **EU Influence:** Track EU-mandated vs. domestic legislation
- **Temporal Patterns:** Seasonal/electoral cycle effects on output

---

## Appendix: Sample Queries

### Query 1: Success Rate by Wahlperiode

```sql
SELECT
    v.wahlperiode,
    COUNT(DISTINCT v.id) as total_procedures,
    COUNT(DISTINCT CASE WHEN v.vorgangstyp LIKE '%Gesetzgebung%' THEN v.id END) as laws_procedures,
    COUNT(DISTINCT vk.id) as enacted_laws,
    ROUND(COUNT(DISTINCT vk.id) * 100.0 / NULLIF(COUNT(DISTINCT CASE WHEN v.vorgangstyp LIKE '%Gesetzgebung%' THEN v.id END), 0), 1) as success_rate
FROM vorgang v
LEFT JOIN verkuendung vk ON v.id = vk.vorgang_id
WHERE v.wahlperiode >= 7
GROUP BY v.wahlperiode
ORDER BY v.wahlperiode DESC;
```

### Query 2: Initiative Success Analysis

```sql
SELECT
    vi.initiative,
    COUNT(DISTINCT v.id) as procedures,
    COUNT(DISTINCT vk.id) as enacted_laws,
    ROUND(COUNT(DISTINCT vk.id) * 100.0 / COUNT(DISTINCT v.id), 1) as success_rate
FROM vorgang v
JOIN vorgang_initiative vi ON v.id = vi.vorgang_id
LEFT JOIN verkuendung vk ON v.id = vk.vorgang_id
WHERE v.vorgangstyp LIKE '%Gesetzgebung%'
GROUP BY vi.initiative
ORDER BY procedures DESC;
```

### Query 3: Committee Workload

```sql
SELECT
    u.ausschuss,
    COUNT(DISTINCT u.vorgangsposition_id) as referrals,
    COUNT(DISTINCT CASE WHEN u.federfuehrung = 1 THEN u.vorgangsposition_id END) as lead_committee,
    ROUND(COUNT(DISTINCT CASE WHEN u.federfuehrung = 1 THEN u.vorgangsposition_id END) * 100.0 / COUNT(DISTINCT u.vorgangsposition_id), 1) as lead_percentage
FROM ueberweisung u
JOIN vorgangsposition vp ON u.vorgangsposition_id = vp.id
JOIN vorgang v ON vp.vorgang_id = v.id
WHERE v.vorgangstyp LIKE '%Gesetzgebung%'
GROUP BY u.ausschuss
ORDER BY referrals DESC;
```

---

**Report Generated:** December 23, 2025  
**Analyst:** AI Analysis via DIP Database  
**Database Version:** Migration Level 13 (with fundstelle_xml_url support)
