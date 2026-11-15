<div align="center">

<img src="docs/img/banner_en.svg" alt="Andean Climate Detective banner" width="100%">

<br>

**English** &nbsp;|&nbsp; [Español](README.es.md)

<br>

![NASA Space Apps 2026](https://img.shields.io/badge/NASA%20Space%20Apps-2026-0B3D91?style=for-the-badge)
![Challenge](https://img.shields.io/badge/Challenge-Earth%20System%20Trend%20Detective-2a78d6?style=for-the-badge)
![Location](https://img.shields.io/badge/Lima%2C%20Peru-Cordillera%20Blanca-1f2937?style=for-the-badge)

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-3D%20game-000000?logo=threedotjs)
![Data](https://img.shields.io/badge/data-Giovanni%20%C2%B7%20AppEEARS-0B3D91)
![Method](https://img.shields.io/badge/method-Mann--Kendall%20%2B%20Sen-2a78d6)
![Languages](https://img.shields.io/badge/game-EN%20%2F%20ES-16a34a)
![Build](https://img.shields.io/badge/build%20step-none-lightgrey)

### [Play it online](https://effortless-dragon-2387f1.netlify.app) &nbsp;·&nbsp; [Data explorer](https://effortless-dragon-2387f1.netlify.app/datos.html)

[![Play online](https://img.shields.io/badge/play%20online-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://effortless-dragon-2387f1.netlify.app)

<img src="docs/img/juego.png" alt="Start screen of the Andean Climate Detective 3D game" width="820">

[Summary](#project-summary) &nbsp;·&nbsp; [Challenge](#the-challenge) &nbsp;·&nbsp; [What we built](#what-we-built-so-far) &nbsp;·&nbsp; [Results](#what-we-found) &nbsp;·&nbsp; [Method](#method) &nbsp;·&nbsp; [Run it](#how-to-run-it) &nbsp;·&nbsp; [NASA data](#nasa-data-used) &nbsp;·&nbsp; [Limits](#limitations)

</div>

---

## Project summary

Andean Climate Detective turns NASA Earth observation data into a short 3D investigation that anyone can play. Players walk the upper Santa River valley (Cordillera Blanca, Ancash, Peru), predict whether each climate variable has risen, fallen or stayed flat, and then see what 25 to 45 years of NASA data and a formal statistical test say, with an honest level of certainty.

The central message: **the upper Santa basin is warming clearly, and the water that sustains the river in the dry season is declining.** Just as important, the game shows what the data cannot prove.

## The challenge

This project by team **Fuerza Espacial** answers the NASA Space Apps Challenge 2026 challenge [Be an Earth System Trend Detective](https://www.spaceappschallenge.org/2026/challenges/).

| | |
|---|---|
| **Problem** | Farmers, communities and local authorities hear that "the climate is changing" and that "the glaciers are leaving", but have no simple way to check it with data for their own area, or to tell a real trend from normal year-to-year variation. |
| **Our answer** | A browser game and a data explorer that convert satellite and model series into plain-language answers, each backed by a statistical test and a certainty level. |
| **Who benefits** | Students and teachers, community leaders, water-user associations and anyone who needs a transparent first look at local trends. |

<details>
<summary><b>Benefits and impact</b></summary>

- Makes trend analysis understandable without statistics training: predict, then compare with the data.
- Teaches the difference between a trend, natural variability (El Niño) and a claim without enough evidence.
- Reusable for any region: swap the Giovanni and AppEEARS files and rebuild.
- Fully open: public NASA data, open-source libraries, no account needed to play.

</details>

---

## What we built so far

<div align="center">
<img src="docs/img/stations_en.svg" alt="The six clue stations: temperature, rain, El Niño red herring, snow, groundwater and storm water" width="100%">
</div>

<br>

| Stage | What we did | Where |
|---|---|---|
| **1. Data selection** | Chose five NASA products, and reviewed and discarded three that would have misled the analysis (see [What we can and cannot claim](#what-we-can-and-cannot-claim)). | `data/`, `descargas/` |
| **2. Statistical pipeline** | Monthly anomalies, Mann-Kendall test with Hamed-Rao correction, Sen's slope with 95 % interval, certainty score from 1 to 5. | `analisis/`, `build_data.py` |
| **3. 3D game** | Vanilla JavaScript and Three.js, no build step. First-person walk through the valley with collisions, six stations, predictions, evidence reveal and a snow-line time machine. | `web/` |
| **4. Data explorer** | Month-by-month view of every series with zoom, date search, comparison and CSV download. | `web/datos.html` |
| **5. El Niño red herring** | A sixth station shows that 2017, the rainiest year in the series, is not a trend: with data up to 2018 rainfall looked like it was rising, with the full series it falls. | `web/game.js` |
| **6. Fact or myth?** | Five claims heard in the valley, each answered as fact, myth or *not enough evidence*, with the supporting number. | `web/game.js` |
| **7. Bilingual interface** | Instant EN/ES switch for the game and the explorer, remembered between visits. | `web/i18n.js` |
| **8. Local voices and Quechua names** | Each station opens with a local character (a farmer from Carhuaz, a market vendor from Huaraz, a hydropower operator...) whose real question the data answers. Stations also carry Quechua names with translation (Yaku, Para, Rit'i...), pending review by Quechua speakers. | `web/personas.js` |
| **9. Share card, river by year, dry vs wet season** | At the end, download a PNG card with your detective rank and top 3 findings. The time machine now also changes the river level with the yearly groundwater, and a season button switches the landscape between wet season and dry season (May to September) using monthly averages. | `web/card.js`, `web/game.js` |
| **10. Lab** | Three experiments: *Make the data lie* (pick start and end years and watch the trend and p-value change; find the window that flips the verdict), *See it from space* (before and after slider with NASA GIBS imagery of the Cordillera Blanca) and *Hear 45 years* (temperature as rising notes, groundwater as fading water). | `web/lab.js` |
| **11. Your zone** | Upload your own NASA Giovanni CSVs (temperature, IMERG rainfall, GLDAS groundwater or runoff) in the Lab and the game rebuilds itself around them: the same Mann-Kendall test with Hamed-Rao correction and Sen's slope, run in the browser (`zona.js`, checked to match the Python results exactly), one station per variable you provide, and the Lab's GIBS imagery centred on your bounding box. Nothing is uploaded to a server. A one-click example uses real Giovanni series for the Rímac basin (Lima), included in `web/ejemplos/rimac/`. Local characters, Quechua names and the El Nino and snow stations are omitted for other regions, and a button returns to the Santa basin. The 3D relief stays the illustrative Andean valley, but it adapts to the zone's climate compared with the Santa: the snow line moves with mean temperature (about 154 m per °C), the ground turns drier with less rain, the river narrows or widens with groundwater or runoff, and a sign shows the zone name. |
| **12. Andean music and adjustable sound** | Music synthesized in the browser (quena, charango and bombo with valley reverb), a river, wind and birds, all with WebAudio and no audio files. A panel next to the sound button has sliders for master volume, music, river and wind, and effects, a switch for birds, and a mute button; settings are remembered. | `web/audio.js` |
| **13. Local characters in 3D** | Inti, the river guardian, speaks in a speech bubble, and the six local characters (Rosa, Don Aurelio, Professor Lucho, Mario, Doña Felicia...) stand in the valley as 3D villagers you can talk to. They are hidden when you play with your own zone data. | `web/actors.js`, `web/personas.js` |
| **14. Easy for first-time players and judges** | A 3-step tutorial (moving, investigating, what certainty 1 to 5 means), a "Clue 2 of 6" progress counter, a compass that points to the next clue and shows how many meters are left, a pulsing column of light over it, tools held in hand from a hotbar, an on-screen joystick on phones and tablets. Technical words (Mann-Kendall, p-value, Sen's slope, anomaly, certainty) show a one-line explanation on hover, focus or tap, and every result links to its NASA source and shows its p-value and Sen slope. |
| **15. A valley to explore** | Each station needs its measuring tool held in hand (thermometer, rain gauge, water level probe, current meter), picked up in the valley and chosen from a bottom tool bar; a backpack lists tools and discoveries. Golden glows mark discoveries (+25 points each), among them llamas and alpacas, a condor, a vizcacha, a Puya raimondii, queñua trees, a hut, a lookout with binoculars that names the peaks (Huascarán, Huandoy, Chopicalqui...), and two houses you can enter. | `web/game.js`, `web/actors.js` |
| **16. The water landscape** | Objects that tell the water story without words: a glacial lake on the east slope that grows with the end-of-game time machine, stone markers showing where the ice ended in 1990, 2005 and 2025 (illustrative), an irrigation channel with a sluice gate that runs from the lake to Doña Felicia's field and drops in the dry season, a weather station by the temperature clue (Stevenson screen, wind vane, anemometer, rain gauge), Andean terraces with potatoes and maize you can climb, a rope suspension bridge, and a "Río Santa · Callejón de Huaylas" sign at the entrance. Five of them are new discoveries with a short fact (for example, Lake Palcacocha grew from about 0.08 km² in 1995 to 0.49 km² in 2018). | `web/game.js` |

<details>
<summary><b>The game, step by step</b></summary>

1. Walk the valley with Inti, the river guardian, and visit the stations.
2. At each one, predict: up, down or no change.
3. See what the data says and how certain the result is.
4. At the El Niño station, learn why one extreme year can fake a trend.
5. Play a round of Fact or myth? with five local claims.
6. Finish in the time machine: how far the snow line climbs with the measured warming.
7. Open the data explorer to check any series yourself.

Maximum score: 100 points per station, 100 for the final, 20 per myth.

</details>

### Workflow

<div align="center">
<img src="docs/img/pipeline.svg" alt="Workflow: Giovanni and AppEEARS, anomalies, Mann-Kendall, Sen's slope, game and explorer" width="900">
</div>

---

## What we found

<div align="center"><img src="docs/img/trends_anim_en.svg" alt="Animated chart: air temperature rising +1.2 °C since 1981 and groundwater base flow falling 35 % since 2000, with Sen trends" width="100%"></div>

![Annual average and Sen trend for the four main variables](docs/img/tendencias.png)

| Variable | Source | Period | Before to now | Total change | Per decade | p | Verdict |
|---|---|---|---|---|---|---|---|
| Air temperature at 2 m | MERRA-2 | 1981-2025 | 8.9 to 10.1 °C | +1.2 °C | **+0.28 °C** | < 0.001 | Significant |
| Groundwater (base flow) | GLDAS Noah 2.1 | 2000-2025 | 294 to 191 mm/yr | **-35 %** | -16 % | < 0.001 | Significant |
| Rain | GPM IMERG v07 | 2006-2025 | 666 to 445 mm/yr | -33 % | -20 % | 0.018 | Significant, short series |
| Dry-season snow, glacier edge | MODIS MOD10A2 | 2001-2025 | ~14 to ~3 % of time | -11 points | -4.4 points | 0.021 | Hint (one point) |
| Surface runoff | GLDAS Noah 2.1 | 2000-2025 | 16 to 14 mm/yr | -12 % | -4.5 % | 0.48 | No clear trend |

> The game shows the **total change** along the trend line over the whole period; the per-decade column is the Sen slope relative to the mean. Both come from the same test.

<div align="center">
<img src="docs/img/evidencia.svg" alt="Statistical evidence bars, minus log10 of p, for each variable, with the p equals 0.05 line" width="800">
</div>

### Snow: what the satellite sees

![Dry-season snow from MODIS: high points always snow-covered and the glacier edge declining](docs/img/nieve_modis.png)

We requested 6 points in the Cordillera Blanca from AppEEARS. Five are snow-covered almost all year and cannot show change. The only point at the **glacier edge** (CB5, -9.90, -77.19) went from snow in about 13 % of clear dry-season weeks (2001-2010) to about 6 % (2016-2025). Because it is a single point we present it as a **hint**, not proof.

### What we can and cannot claim

We gave as much weight to what we **cannot** say as to what we can.

| Status | Claim |
|---|---|
| **Yes** | Temperature rises (+0.28 °C per decade, 45 years, p < 0.001). |
| **Yes** | The groundwater feeding the river in the dry season declines (GLDAS 2.1, p < 0.001). |
| **With caution** | Rain declines, but the series is only 20 years and El Niño weighs heavily. |
| **Hint** | Glacier-edge snow shrinks. One point only; with monthly data the trend is not significant (p = 0.07). |
| **Discarded** | GLDAS snow water equivalent: the model does not simulate glaciers and has an artificial jump in 2006. |
| **Discarded** | Merging GLDAS 2.0 (1948-2014) with 2.1 (2000-present): in their overlap the anomalies do not match (r = 0.04), so merging would create a false jump. |
| **Discarded** | MODIS land surface temperature (MOD11A2): no trend (p = 0.98), clear-sky only, and it mixes snow and rock within 1 km. |

![GLDAS 2.0 and 2.1 groundwater anomalies over 2000-2014](docs/img/gldas_versiones.png)

---

## Method

```mermaid
flowchart LR
    A["Monthly basin averages<br/>box -78 to -77 W, -10.2 to -8.1 S"]:::a --> B["Remove seasonality<br/>monthly anomalies"]:::b
    B --> C["Mann-Kendall<br/>Hamed-Rao correction"]:::c
    C --> D["Sen's slope<br/>95 % interval"]:::c
    D --> E["Certainty 1 to 5<br/>from the p-value"]:::d
    E --> F["Game and explorer"]:::e
    classDef a fill:#0b3d91,stroke:#0b3d91,color:#fff
    classDef b fill:#2a78d6,stroke:#2a78d6,color:#fff
    classDef c fill:#0e8fb3,stroke:#0e8fb3,color:#fff
    classDef d fill:#f59e0b,stroke:#f59e0b,color:#111
    classDef e fill:#16a34a,stroke:#16a34a,color:#fff
```

1. **Basin-averaged monthly data** (box -78 to -77 °W, -10.2 to -8.1 °S) downloaded from NASA Giovanni as *Time Series, Area-Averaged*.
2. **Seasonality removed:** each month's historical mean is subtracted (anomalies).
3. **Mann-Kendall test with Hamed-Rao correction.** Monthly data are autocorrelated; without the correction p-values would be too optimistic.
4. **Sen's slope** with a 95 % confidence interval, robust to extreme values.
5. **Snow (MODIS):** cloud-free weeks only (`Maximum_Snow_Extent` 200 = snow, 25 = no snow; 50 = cloud, discarded). Indicator defined before looking at the data: percent of dry-season weeks (May to September) with snow, per year.
6. **Certainty in the game:** the p-value maps to 1 to 5 points (p < 0.001 gives 5). When a variable is not significant, the game estimates how many more years of data would be needed to detect it (Weatherhead et al., 1998).

Mann-Kendall counts how many pairs of observations rise and how many fall:

```math
S = \sum_{i \lt j} \mathrm{sgn}(x_j - x_i)
```

and Sen's slope is the median of all pairwise slopes:

```math
\hat{\beta} = \mathrm{median} \left( \frac{x_j - x_i}{j - i} \right)_{i \lt j}
```

---

## How to run it

**Online, nothing to install:** [effortless-dragon-2387f1.netlify.app](https://effortless-dragon-2387f1.netlify.app) (game) and [datos.html](https://effortless-dragon-2387f1.netlify.app/datos.html) (data explorer). Works best on a laptop or desktop browser with WebGL; phones and tablets get an on-screen joystick.

<details open>
<summary><b>Play the game (nothing to install except Python)</b></summary>

Open a terminal in the project folder (on Windows: PowerShell) and run:

```bash
python serve.py
```

| Page | Address |
|---|---|
| Game | http://127.0.0.1:8765 (EN/ES button at top right; or add `?lang=en` / `?lang=es`) |
| Data explorer | http://127.0.0.1:8765/datos.html |

Three.js, textures, sky and character are bundled in `web/`, so it works offline. Only the typefaces (Google Fonts) and the satellite images in the Lab (NASA GIBS) need internet. Press `Ctrl+C` in the terminal to stop the server.

<img src="docs/img/explorador.png" alt="Data explorer with the annual temperature series and its trend" width="820">

</details>

<details>
<summary><b>Reproduce the analysis</b></summary>

```bash
pip install -r requirements.txt

python build_data.py                                     # data/ -> web/data.js (what the game uses)
python analisis/make_figures.py                          # figures in this README
python analisis/giovanni_trends.py data/giovanni --out docs/resultados/giovanni
python analisis/appeears_trends.py data/appeears --out docs/resultados/appeears
```

Full tables are in [`docs/resultados/`](docs/resultados/).

</details>

<details>
<summary><b>Use it for another region</b></summary>

1. In [NASA Giovanni](https://giovanni.gsfc.nasa.gov/giovanni/) draw your area and download these monthly variables as *Time Series, Area-Averaged*: `M2TMNXSLV` T2M, `GPM_3IMERGM` precipitation, `GLDAS_NOAH025_M 2.1` Qsb_acc and Qs_acc.
2. Save the CSVs in `data/giovanni/`.
3. For snow, create a *Point Sample* in [NASA AppEEARS](https://appeears.earthdatacloud.nasa.gov/) with `MOD10A2.061` (`Maximum_Snow_Extent`) and save `*-results.csv` in `data/appeears/`. Change `SNOW_POINT` in `build_data.py` to a point at your glacier edge.
4. Run `python build_data.py` and the game uses your data.

</details>

<details>
<summary><b>Architecture and folder structure</b></summary>

```mermaid
flowchart TD
    subgraph Input
        G["data/giovanni<br/>4 monthly series"]
        M["data/appeears<br/>6 MODIS points"]
    end
    subgraph Analysis
        T["analisis/trend_analysis.py<br/>anomalies, Mann-Kendall, Sen"]
        B["build_data.py"]
    end
    subgraph Output
        D["web/data.js"]
        J["web/index.html<br/>3D game"]
        E["web/datos.html<br/>explorer"]
        R["docs/resultados<br/>tables and plots"]
    end
    G --> B
    M --> B
    T --> B
    B --> D
    D --> J
    D --> E
    T --> R
```

```
├── web/                    3D game and data explorer (HTML + JS + Three.js, no build)
│   ├── index.html, game.js     game: valley, Inti, stations, tools, discoveries, fact or myth, finale
│   ├── actors.js               3D characters and objects: Inti, villagers, animals, Andean plants, tools
│   ├── audio.js                synthesized Andean music and sound effects (WebAudio)
│   ├── i18n.js                 Spanish and English texts (game and explorer)
│   ├── zona.js                 browser port of the Giovanni analysis (Your zone)
│   ├── custom.js               loads a saved zone before the game
│   ├── lab.js                  lab: window traps, NASA GIBS imagery, sonification
│   ├── glosario.js             pop-up glossary of technical terms
│   ├── card.js                 share-card image (PNG) at the end of the game
│   ├── personas.js             local characters and Quechua station names
│   ├── datos.html, datos.js    explorer: zoom, search, table, CSV
│   ├── ejemplos/rimac/         real Giovanni CSVs for the one-click Your zone example
│   └── data.js                 generated by build_data.py (do not edit by hand)
├── build_data.py           Turns data/ into web/data.js with the statistics
├── serve.py                Local server without cache (python serve.py)
├── app.py                  Earlier Streamlit prototype
├── analisis/
│   ├── trend_analysis.py       anomalies, Hamed-Rao Mann-Kendall, Sen (core)
│   ├── giovanni_trends.py      reads Giovanni CSVs, converts units, tables and plots
│   ├── appeears_trends.py      MODIS snow and surface temperature per point
│   └── make_figures.py         README figures
├── descargas/
│   ├── power_download.py       NASA POWER point series (no key)
│   └── merra2_download.py      MERRA-2 subset with earthaccess (Earthdata Login)
├── data/
│   ├── giovanni/               4 series used in the game
│   ├── giovanni_extra/         reviewed and discarded series (TRMM, GLDAS 2.0, SWE)
│   └── appeears/               6 MODIS points in the Cordillera Blanca
└── docs/
    ├── img/                    figures, diagrams and screenshots
    └── resultados/             trend tables (CSV) and per-variable plots
```

</details>

---

## NASA data used

| Dataset | Product | Resolution | Access | DOI |
|---|---|---|---|---|
| Air temperature at 2 m | MERRA-2 `M2TMNXSLV` v5.12.4 | 0.5° x 0.625° (~50 km), monthly | GES DISC, Giovanni | [10.5067/AP1B0BA5PD2K](https://doi.org/10.5067/AP1B0BA5PD2K) |
| Precipitation | GPM IMERG Final `GPM_3IMERGM` v07 | 0.1°, monthly | GES DISC, Giovanni | [10.5067/GPM/IMERG/3B-MONTH/07](https://doi.org/10.5067/GPM/IMERG/3B-MONTH/07) |
| Subsurface and surface runoff | GLDAS Noah `GLDAS_NOAH025_M` v2.1 | 0.25°, monthly | GES DISC, Giovanni | [10.5067/SXAVCZFAQLNO](https://doi.org/10.5067/SXAVCZFAQLNO) |
| Snow cover | MODIS Terra `MOD10A2` v6.1 | 500 m, 8-day | NSIDC DAAC, AppEEARS | [10.5067/MODIS/MOD10A2.061](https://doi.org/10.5067/MODIS/MOD10A2.061) |
| Land surface temperature | MODIS Terra `MOD11A2` v6.1 | 1 km, 8-day | LP DAAC, AppEEARS | [10.5067/MODIS/MOD11A2.061](https://doi.org/10.5067/MODIS/MOD11A2.061) |
| Groundwater, comparison only (discarded) | GLDAS Noah `GLDAS_NOAH025_M` v2.0 | 0.25°, monthly | GES DISC, Giovanni | [10.5067/9SQ1B3ZXP2C5](https://doi.org/10.5067/9SQ1B3ZXP2C5) |
| Satellite images in the Lab | GIBS layers `MODIS_Terra_CorrectedReflectance_TrueColor` and `MODIS_Terra_NDSI_Snow_Cover` | 250 m to 500 m, daily | [NASA GIBS](https://www.earthdata.nasa.gov/gibs) (WMS) | images only, not used in the statistics |


### How to cite the datasets

- Global Modeling and Assimilation Office (GMAO) (2015). *MERRA-2 tavgM_2d_slv_Nx: 2d, Monthly mean, Time-Averaged, Single-Level, Assimilation, Single-Level Diagnostics V5.12.4.* NASA GES DISC. https://doi.org/10.5067/AP1B0BA5PD2K
- Huffman, G. J., Stocker, E. F., Bolvin, D. T., Nelkin, E. J. and Tan, J. (2023). *GPM IMERG Final Precipitation L3 1 month 0.1 degree x 0.1 degree V07.* NASA GES DISC. https://doi.org/10.5067/GPM/IMERG/3B-MONTH/07
- Beaudoing, H. and Rodell, M. (2020). *GLDAS Noah Land Surface Model L4 monthly 0.25 x 0.25 degree, Version 2.1.* NASA GES DISC. https://doi.org/10.5067/SXAVCZFAQLNO
- Beaudoing, H. and Rodell, M. (2019). *GLDAS Noah Land Surface Model L4 monthly 0.25 x 0.25 degree, Version 2.0.* NASA GES DISC. https://doi.org/10.5067/9SQ1B3ZXP2C5 (used only for the discarded 2.0 vs 2.1 comparison)
- Hall, D. K. and Riggs, G. A. (2021). *MODIS/Terra Snow Cover 8-Day L3 Global 500m SIN Grid, Version 61.* NASA NSIDC DAAC. https://doi.org/10.5067/MODIS/MOD10A2.061
- Wan, Z., Hook, S. and Hulley, G. (2021). *MODIS/Terra Land Surface Temperature/Emissivity 8-Day L3 Global 1km SIN Grid V061.* NASA LP DAAC. https://doi.org/10.5067/MODIS/MOD11A2.061

**Tools and software:** Python, pandas, SciPy, pyMannKendall, Matplotlib, Three.js, vanilla JavaScript (ES modules), NASA Giovanni, NASA AppEEARS.

## Limitations

- MERRA-2 and GLDAS are **models fed with observations**, not direct measurements. GLDAS does not simulate glaciers.
- Cells of 25 to 50 km mix snow peaks, valleys and gullies of the basin.
- The rain series is short (2006-2025) and El Niño weighs heavily on it.
- Snow comes from **a single point**. Confirming it needs more points at the glacier edge (4,800-5,200 m) or an area-based analysis.
- The snow line in the game is illustrative: about 154 m higher per °C, from the typical 6.5 °C/km lapse rate.

## Next steps

- [ ] Request 15 to 20 MODIS points at the glacier edge and add the Aqua satellite (`MYD10A2`) to confirm the snow trend.
- [ ] Validate temperature and rain with independent sources (ERA5, CHIRPS) in the KNMI Climate Explorer.
- [ ] Compare with measured Santa River discharge (ANA stations) and INAIGEM glacier inventories.
- [ ] Download the data straight from the NASA APIs inside the game, without going through Giovanni.

## Team

**Fuerza Espacial**

| Name | Role |
|---|---|
| Franco Pacheco | Data analysis and front-end: NASA data selection and validation (GLDAS, IMERG, MODIS), Lab charts |
| Irán Alvarez | Data analysis and front-end: trend statistics (Mann-Kendall, Sen slope), data explorer and teacher guide |
| Ruben Coorahua | Data analysis and front-end: Giovanni data processing, 3D game logic and integration |
| Sofía Herrera | Data analysis and front-end: El Niño and snow-cover analysis, clue texts and glossary |
| Alejandro Chipayo | Front-end: interface, responsive design, touch controls and accessibility |
| Angello Zuloaga | Front-end: 3D scenery, characters and animations |

## References

- Hamed, K. H. and Rao, A. R. (1998). A modified Mann-Kendall trend test for autocorrelated data. *Journal of Hydrology*, 204(1-4), 182-196. https://doi.org/10.1016/S0022-1694(97)00125-X
- Hussain, M. M. and Mahmud, I. (2019). pyMannKendall: a python package for non parametric Mann Kendall family of trend tests. *Journal of Open Source Software*, 4(39), 1556. https://doi.org/10.21105/joss.01556
- Kendall, M. G. (1975). *Rank Correlation Methods*. Griffin, London.
- Mann, H. B. (1945). Nonparametric tests against trend. *Econometrica*, 13(3), 245-259. https://doi.org/10.2307/1907187
- Sen, P. K. (1968). Estimates of the regression coefficient based on Kendall's tau. *Journal of the American Statistical Association*, 63(324), 1379-1389. https://doi.org/10.1080/01621459.1968.10480934
- Weatherhead, E. C. et al. (1998). Factors affecting the detection of trends: statistical considerations and applications to environmental data. *Journal of Geophysical Research: Atmospheres*, 103(D14), 17149-17161. https://doi.org/10.1029/98JD00995

## Acknowledgments

- Data from NASA GES DISC, NASA LP DAAC and NASA NSIDC DAAC, via Giovanni and AppEEARS.
- We acknowledge the use of imagery provided by services from NASA's Global Imagery Browse Services (GIBS), part of NASA's Earth Science Data and Information System (ESDIS).
- Libraries: [Three.js](https://threejs.org/), [pyMannKendall](https://github.com/mmhs013/pyMannKendall), SciPy, pandas, Matplotlib.
- Created for the NASA Space Apps Challenge 2026. NASA does not endorse this project. Space Apps is an international hackathon organized by NASA; the project uses NASA open data under its public data policy.

<div align="center"><sub>Made for NASA Space Apps Challenge 2026 &nbsp;·&nbsp; Team Fuerza Espacial</sub></div>
