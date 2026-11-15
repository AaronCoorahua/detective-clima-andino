<div align="center">

<img src="docs/img/banner_es.svg" alt="Banner de Detective del Clima Andino" width="100%">

<br>

[English](README.md) &nbsp;|&nbsp; **Español**

<br>

![NASA Space Apps 2026](https://img.shields.io/badge/NASA%20Space%20Apps-2026-0B3D91?style=for-the-badge)
![Reto](https://img.shields.io/badge/Reto-Earth%20System%20Trend%20Detective-2a78d6?style=for-the-badge)
![Lugar](https://img.shields.io/badge/Lima%2C%20Per%C3%BA-Cordillera%20Blanca-1f2937?style=for-the-badge)

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-juego%203D-000000?logo=threedotjs)
![Datos](https://img.shields.io/badge/datos-Giovanni%20%C2%B7%20AppEEARS-0B3D91)
![Método](https://img.shields.io/badge/m%C3%A9todo-Mann--Kendall%20%2B%20Sen-2a78d6)
![Idiomas](https://img.shields.io/badge/juego-ES%20%2F%20EN-16a34a)
![Build](https://img.shields.io/badge/paso%20de%20build-ninguno-lightgrey)

### [Juega en línea](https://effortless-dragon-2387f1.netlify.app) &nbsp;·&nbsp; [Explorador de datos](https://effortless-dragon-2387f1.netlify.app/datos.html)

[![Jugar en línea](https://img.shields.io/badge/jugar%20en%20l%C3%ADnea-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://effortless-dragon-2387f1.netlify.app)

<img src="docs/img/juego.png" alt="Pantalla de inicio del juego 3D Detective del Clima Andino" width="820">

[Resumen](#resumen-del-proyecto) &nbsp;·&nbsp; [Reto](#el-reto) &nbsp;·&nbsp; [Lo construido](#lo-que-hemos-construido-hasta-ahora) &nbsp;·&nbsp; [Resultados](#qué-encontramos) &nbsp;·&nbsp; [Método](#método) &nbsp;·&nbsp; [Uso](#cómo-usarlo) &nbsp;·&nbsp; [Datos NASA](#datos-de-la-nasa-utilizados) &nbsp;·&nbsp; [Límites](#limitaciones)

</div>

---

## Resumen del proyecto

Detective del Clima Andino convierte datos de observación de la Tierra de la NASA en una breve investigación 3D que cualquiera puede jugar. El jugador recorre el valle del alto río Santa (Cordillera Blanca, Áncash, Perú), predice si cada variable climática subió, bajó o siguió igual, y luego ve lo que dicen entre 25 y 45 años de datos de la NASA y una prueba estadística formal, con un nivel de certeza honesto.

El mensaje central: **la cuenca alta del Santa se calienta de forma clara y el agua que sostiene al río en la época seca está bajando.** Igual de importante: el juego muestra lo que los datos no pueden probar.

## El reto

Este proyecto del equipo **Fuerza Espacial** responde al reto del NASA Space Apps Challenge 2026 [Be an Earth System Trend Detective](https://www.spaceappschallenge.org/2026/challenges/).

| | |
|---|---|
| **Problema** | Agricultores, comunidades y autoridades escuchan que "el clima está cambiando" y que "los glaciares se están yendo", pero no tienen una forma simple de comprobarlo con datos de su propia zona, ni de distinguir una tendencia real de la variación normal entre años. |
| **Nuestra respuesta** | Un juego en el navegador y un explorador de datos que convierten series satelitales y de modelos en respuestas claras, cada una respaldada por una prueba estadística y un nivel de certeza. |
| **A quién beneficia** | Estudiantes y docentes, líderes comunitarios, juntas de usuarios de agua y cualquiera que necesite una primera mirada transparente a las tendencias locales. |

<details>
<summary><b>Beneficios e impacto</b></summary>

- Hace comprensible el análisis de tendencias sin formación estadística: primero predices, luego comparas con los datos.
- Enseña la diferencia entre una tendencia, la variabilidad natural (El Niño) y una afirmación sin pruebas suficientes.
- Reutilizable en cualquier región: cambia los archivos de Giovanni y AppEEARS y vuelve a generar.
- Totalmente abierto: datos públicos de la NASA, bibliotecas de código abierto, sin cuenta para jugar.

</details>

---

## Lo que hemos construido hasta ahora

<div align="center">
<img src="docs/img/stations_es.svg" alt="Las seis estaciones de pistas: temperatura, lluvia, pista falsa de El Niño, nieve, agua subterránea y agua de tormentas" width="100%">
</div>

<br>

| Etapa | Qué hicimos | Dónde |
|---|---|---|
| **1. Selección de datos** | Elegimos cinco productos NASA y revisamos y descartamos tres que habrían confundido el análisis (ver [Qué sí y qué no podemos afirmar](#qué-sí-y-qué-no-podemos-afirmar)). | `data/`, `descargas/` |
| **2. Flujo estadístico** | Anomalías mensuales, prueba de Mann-Kendall con corrección de Hamed-Rao, pendiente de Sen con intervalo del 95 %, puntaje de certeza de 1 a 5. | `analisis/`, `build_data.py` |
| **3. Juego 3D** | JavaScript puro y Three.js, sin paso de compilación. Recorrido en primera persona por el valle con colisiones, seis estaciones, predicciones, revelación de evidencia y máquina del tiempo de la línea de nieve. | `web/` |
| **4. Explorador de datos** | Vista mes a mes de cada serie con zoom, búsqueda de fechas, comparación y descarga en CSV. | `web/datos.html` |
| **5. Pista falsa de El Niño** | Una sexta estación muestra que 2017, el año más lluvioso de la serie, no es una tendencia: con datos hasta 2018 la lluvia parecía subir, con la serie completa baja. | `web/game.js` |
| **6. ¿Dato o mito?** | Cinco frases que se oyen en el valle, cada una respondida como dato, mito o *no hay pruebas suficientes*, con la cifra que la respalda. | `web/game.js` |
| **7. Interfaz bilingüe** | Cambio instantáneo ES/EN en el juego y el explorador, recordado entre visitas. | `web/i18n.js` |
| **8. Voces locales y nombres en quechua** | Cada estación abre con un personaje local (una agricultora de Carhuaz, una comerciante de Huaraz, un operador de hidroeléctrica...) cuya pregunta real responden los datos. Las estaciones llevan además nombres en quechua con su traducción (Yaku, Para, Rit'i...), pendientes de revisión por hablantes. | `web/personas.js` |
| **9. Tarjeta para compartir, río según el año, época seca y de lluvias** | Al terminar se descarga una tarjeta PNG con tu rango de detective y tus 3 hallazgos. La máquina del tiempo cambia también el nivel del río según el agua subterránea de cada año, y un botón de época cambia el paisaje entre lluvias y época seca (mayo a septiembre) con promedios mensuales. | `web/card.js`, `web/game.js` |
| **10. Laboratorio** | Tres experimentos: *Haz que los datos mientan* (elige año de inicio y fin y mira cambiar la tendencia y el p-valor; encuentra la ventana que invierte el veredicto), *Mira desde el espacio* (deslizador antes y después con imágenes NASA GIBS de la Cordillera Blanca) y *Escucha 45 años* (temperatura como notas que suben, agua subterránea como agua que se apaga). | `web/lab.js` |
| **11. Tu zona** | Carga tus propios CSV de NASA Giovanni (temperatura, lluvia IMERG, agua subterránea o escorrentía GLDAS) en el Laboratorio y el juego se reconstruye con ellos: la misma prueba de Mann-Kendall con corrección de Hamed-Rao y pendiente de Sen, ejecutada en el navegador (`zona.js`, verificada contra los resultados de Python), una estación por cada variable que aportes y las imágenes GIBS del Laboratorio centradas en tu caja geográfica. No se sube nada a ningún servidor. Un botón de ejemplo carga series reales de Giovanni de la cuenca del Rímac (Lima), incluidas en `web/ejemplos/rimac/`. Los personajes locales, los nombres en quechua y las estaciones de El Niño y nieve se omiten en otras regiones, y un botón vuelve a la cuenca del Santa. El relieve 3D sigue siendo el valle andino ilustrativo, pero se adapta al clima de la zona comparado con el Santa: la línea de nieve se mueve con la temperatura media (unos 154 m por °C), el suelo se ve más seco con menos lluvia, el río se angosta o ensancha según el agua subterránea o la escorrentía, y un cartel muestra el nombre de la zona. |
| **12. Música andina y sonido regulable** | Música sintetizada en el navegador (quena, charango y bombo con reverberación de valle), río, viento y pájaros, todo con WebAudio y sin archivos de audio. Un panel junto al botón de sonido tiene controles de volumen general, música, río y viento, y efectos, un interruptor para los pájaros y un botón de silencio; los ajustes se recuerdan. | `web/audio.js` |
| **13. Personajes locales en 3D** | Inti, el guardián del río, habla con un globo de diálogo, y los seis personajes locales (Rosa, Don Aurelio, el profesor Lucho, Mario, Doña Felicia...) están en el valle como pobladores en 3D con los que puedes conversar. Se ocultan al jugar con datos de tu propia zona. | `web/actors.js`, `web/personas.js` |
| **14. Fácil para quien juega por primera vez y para el jurado** | Tutorial de 3 pasos (moverse, investigar y qué significa la certeza de 1 a 5), contador "Pista 2 de 6", una brújula que apunta a la siguiente pista y marca los metros que faltan, una columna de luz que late sobre ella, herramientas en la mano desde una barra rápida, joystick en pantalla en celulares y tablets. Las palabras técnicas (Mann-Kendall, p-valor, pendiente de Sen, anomalía, certeza) muestran una explicación de una línea al pasar el ratón, enfocarlas o tocarlas, y cada resultado enlaza a su fuente en la NASA y muestra su p-valor y pendiente de Sen. |
| **15. Un valle para explorar** | Cada estación necesita su herramienta de medición en la mano (termómetro, pluviómetro, sonda de nivel, correntómetro), que se recoge en el valle y se elige en una barra inferior; una mochila muestra herramientas y descubrimientos. Los brillos dorados marcan descubrimientos (+25 puntos cada uno), entre ellos llamas y alpacas, un cóndor, una vizcacha, una Puya raimondii, queñuales, una choza, un mirador con binoculares que nombra los nevados (Huascarán, Huandoy, Chopicalqui...) y dos casas en las que se puede entrar. | `web/game.js`, `web/actors.js` |
| **16. El paisaje del agua** | Objetos que cuentan la historia del agua sin palabras: una laguna de origen glaciar en la ladera este que crece con la máquina del tiempo del final, marcas de piedra que muestran hasta dónde llegaba el hielo en 1990, 2005 y 2025 (ilustrativas), una acequia con compuerta que va de la laguna a la chacra de Doña Felicia y baja en la época seca, una estación meteorológica junto a la pista de temperatura (caseta, veleta, anemómetro, pluviómetro), andenes con papa y maíz que se pueden subir, un puente colgante de cuerda y un cartel "Río Santa · Callejón de Huaylas" a la entrada. Cinco de ellos son descubrimientos nuevos con un dato breve (por ejemplo, la laguna Palcacocha pasó de unos 0.08 km² en 1995 a 0.49 km² en 2018). | `web/game.js` |

<details>
<summary><b>El juego, paso a paso</b></summary>

1. Recorre el valle con Inti, el guardián del río, y visita las estaciones.
2. En cada una, predice: sube, baja o sin cambio.
3. Mira lo que dicen los datos y qué tan seguro es el resultado.
4. En la estación de El Niño, descubre por qué un año extremo puede simular una tendencia.
5. Juega una ronda de ¿Dato o mito? con cinco frases locales.
6. Termina en la máquina del tiempo: cuánto sube la línea de nieve con el calentamiento medido.
7. Abre el explorador de datos para revisar cualquier serie por tu cuenta.

Puntaje máximo: 100 puntos por estación, 100 por el final, 20 por mito.

</details>

### Flujo de trabajo

<div align="center">
<img src="docs/img/pipeline.svg" alt="Flujo: Giovanni y AppEEARS, anomalías, Mann-Kendall, pendiente de Sen, juego y explorador" width="900">
</div>

---

## Qué encontramos

<div align="center"><img src="docs/img/trends_anim_es.svg" alt="Gráfico animado: la temperatura del aire sube +1.2 °C desde 1981 y el caudal base subterráneo baja 35 % desde 2000, con tendencias de Sen" width="100%"></div>

![Promedio anual y tendencia de Sen de las cuatro variables principales](docs/img/tendencias.png)

| Variable | Fuente | Periodo | Antes → ahora | Cambio total | Por década | p | Veredicto |
|---|---|---|---|---|---|---|---|
| Temperatura del aire a 2 m | MERRA-2 | 1981–2025 | 8.9 → 10.1 °C | +1.2 °C | **+0.28 °C** | < 0.001 | Significativo |
| Agua subterránea (caudal base) | GLDAS Noah 2.1 | 2000–2025 | 294 → 191 mm/año | **−35 %** | −16 % | < 0.001 | Significativo |
| Lluvia | GPM IMERG v07 | 2006–2025 | 666 → 445 mm/año | −33 % | −20 % | 0.018 | Significativo, serie corta |
| Nieve en época seca, borde del glaciar | MODIS MOD10A2 | 2001–2025 | ~14 → ~3 % del tiempo | −11 puntos | −4.4 puntos | 0.021 | Indicio (1 punto) |
| Escorrentía superficial | GLDAS Noah 2.1 | 2000–2025 | 16 → 14 mm/año | −12 % | −4.5 % | 0.48 | Sin tendencia clara |

> El juego muestra el **cambio total** a lo largo de la línea de tendencia en todo el periodo; la columna por década es la pendiente de Sen relativa al promedio. Ambas salen de la misma prueba.

<div align="center">
<img src="docs/img/evidencia.svg" alt="Barras de evidencia estadística, en menos log10 de p, para cada variable, con la línea de p igual a 0.05" width="800">
</div>

### Nieve: lo que ve el satélite

![Nieve en época seca según MODIS: los puntos altos siempre nevados y el borde del glaciar en descenso](docs/img/nieve_modis.png)

Pedimos a AppEEARS 6 puntos de la Cordillera Blanca. Cinco están nevados casi todo el año y no pueden mostrar cambio. El único punto en el **borde del glaciar** (CB5, −9.90, −77.19) pasó de tener nieve en cerca del 13 % de las semanas despejadas de la época seca (2001–2010) a cerca del 6 % (2016–2025). Por ser un solo punto lo presentamos como **indicio**, no como prueba.

### Qué sí y qué no podemos afirmar

Le dimos tanta importancia a lo que **no** podemos decir como a lo que sí.

| Estado | Afirmación |
|---|---|
| **Sí** | La temperatura sube (+0.28 °C por década, 45 años de datos, p < 0.001). |
| **Sí** | El agua subterránea que alimenta al río en la época seca baja (GLDAS 2.1, p < 0.001). |
| **Con cautela** | La lluvia baja, pero son solo 20 años y El Niño pesa mucho. |
| **Indicio** | La nieve del borde del glaciar se reduce. Es un solo punto, y con datos mensuales la tendencia no es significativa (p = 0.07). |
| **Descartado** | La nieve de GLDAS (SWE): el modelo no simula glaciares y tiene un salto artificial en 2006. |
| **Descartado** | Unir GLDAS 2.0 (1948–2014) con 2.1 (2000–hoy): en los años que comparten, sus anomalías no se parecen (r = 0.04), así que la unión crearía un salto falso. |
| **Descartado** | La temperatura de superficie de MODIS (MOD11A2): no muestra tendencia (p = 0.98), solo mide en días despejados y mezcla nieve y roca en 1 km. |

![Anomalías de agua subterránea de GLDAS 2.0 y 2.1 en 2000–2014](docs/img/gldas_versiones.png)

---

## Método

```mermaid
flowchart LR
    A["Promedios mensuales de la cuenca<br/>caja -78 a -77 O, -10.2 a -8.1 S"]:::a --> B["Quitar estacionalidad<br/>anomalías mensuales"]:::b
    B --> C["Mann-Kendall<br/>corrección Hamed-Rao"]:::c
    C --> D["Pendiente de Sen<br/>IC 95 %"]:::c
    D --> E["Certeza de 1 a 5<br/>según el p-valor"]:::d
    E --> F["Juego y explorador"]:::e
    classDef a fill:#0b3d91,stroke:#0b3d91,color:#fff
    classDef b fill:#2a78d6,stroke:#2a78d6,color:#fff
    classDef c fill:#0e8fb3,stroke:#0e8fb3,color:#fff
    classDef d fill:#f59e0b,stroke:#f59e0b,color:#111
    classDef e fill:#16a34a,stroke:#16a34a,color:#fff
```

1. **Datos mensuales promediados sobre la cuenca alta** (caja −78 a −77 °O, −10.2 a −8.1 °S), descargados de NASA Giovanni como *Time Series, Area-Averaged*.
2. **Se quita la estacionalidad:** a cada mes se le resta el promedio histórico de ese mes (anomalías).
3. **Prueba de Mann-Kendall con la corrección de Hamed-Rao.** Los datos mensuales están autocorrelacionados y, sin esta corrección, la prueba daría p-valores demasiado optimistas.
4. **Pendiente de Sen** con intervalo de confianza del 95 %, robusta a valores extremos.
5. **Nieve (MODIS):** solo semanas sin nubes (`Maximum_Snow_Extent` = 200 nieve, 25 sin nieve; 50 = nube, se descarta). Indicador definido antes de ver los datos: % de semanas con nieve en la época seca (mayo–septiembre), por año.
6. **Certeza en el juego:** el p-valor se traduce en 1 a 5 puntos (p < 0.001 → 5). Si una variable no es significativa, el juego estima cuántos años más de datos harían falta para detectarla (Weatherhead et al., 1998).

El estadístico de Mann-Kendall cuenta cuántos pares de observaciones suben y cuántos bajan:

```math
S = \sum_{i \lt j} \mathrm{sgn}(x_j - x_i)
```

y la pendiente de Sen es la mediana de todas las pendientes entre pares:

```math
\hat{\beta} = \mathrm{mediana} \left( \frac{x_j - x_i}{j - i} \right)_{i \lt j}
```

---

## Cómo usarlo

**En línea, sin instalar nada:** [effortless-dragon-2387f1.netlify.app](https://effortless-dragon-2387f1.netlify.app) (juego) y [datos.html](https://effortless-dragon-2387f1.netlify.app/datos.html) (explorador de datos). Funciona mejor en el navegador de una laptop o computadora con WebGL; en celulares y tablets aparece un joystick en pantalla.

<details open>
<summary><b>Jugar (solo necesitas Python)</b></summary>

Abre una terminal en la carpeta del proyecto (en Windows: PowerShell) y ejecuta:

```bash
python serve.py
```

| Página | Dirección |
|---|---|
| Juego | http://127.0.0.1:8765 (botón **EN/ES** arriba a la derecha; o agrega `?lang=en` / `?lang=es`) |
| Explorador de datos | http://127.0.0.1:8765/datos.html |

Three.js, las texturas, el cielo y el personaje están dentro de `web/`, así que funciona sin internet. Solo las fuentes tipográficas (Google Fonts) y las imágenes satelitales del Laboratorio (NASA GIBS) necesitan conexión. Pulsa `Ctrl+C` en la terminal para detener el servidor.

<img src="docs/img/explorador.png" alt="Explorador de datos con la serie anual de temperatura y su tendencia" width="820">

</details>

<details>
<summary><b>Reproducir el análisis</b></summary>

```bash
pip install -r requirements.txt

python build_data.py                                     # data/ -> web/data.js (lo que usa el juego)
python analisis/make_figures.py                          # figuras de este README
python analisis/giovanni_trends.py data/giovanni --out docs/resultados/giovanni
python analisis/appeears_trends.py data/appeears --out docs/resultados/appeears
```

Las tablas completas están en [`docs/resultados/`](docs/resultados/).

</details>

<details>
<summary><b>Usarlo en otra región</b></summary>

1. En [NASA Giovanni](https://giovanni.gsfc.nasa.gov/giovanni/) dibuja tu zona y descarga, como *Time Series, Area-Averaged*, estas variables mensuales: `M2TMNXSLV` T2M, `GPM_3IMERGM` precipitation, `GLDAS_NOAH025_M 2.1` Qsb_acc y Qs_acc.
2. Guarda los CSV en `data/giovanni/`.
3. Para la nieve, crea en [NASA AppEEARS](https://appeears.earthdatacloud.nasa.gov/) un *Point Sample* con `MOD10A2.061` (`Maximum_Snow_Extent`) y guarda el `*-results.csv` en `data/appeears/`. Cambia `SNOW_POINT` en `build_data.py` por un punto en el borde de tu glaciar.
4. Corre `python build_data.py` y el juego usa tus datos.

</details>

<details>
<summary><b>Arquitectura y estructura de carpetas</b></summary>

```mermaid
flowchart TD
    subgraph Entrada
        G["data/giovanni<br/>4 series mensuales"]
        M["data/appeears<br/>6 puntos MODIS"]
    end
    subgraph Analisis
        T["analisis/trend_analysis.py<br/>anomalías, Mann-Kendall, Sen"]
        B["build_data.py"]
    end
    subgraph Salida
        D["web/data.js"]
        J["web/index.html<br/>juego 3D"]
        E["web/datos.html<br/>explorador"]
        R["docs/resultados<br/>tablas y gráficos"]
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
├── web/                    Juego 3D y explorador de datos (HTML + JS + Three.js, sin build)
│   ├── index.html, game.js     juego: valle, Inti, estaciones, herramientas, descubrimientos, ¿dato o mito? y final
│   ├── actors.js               personajes y objetos 3D: Inti, pobladores, animales, plantas andinas, herramientas
│   ├── audio.js                música andina y efectos sintetizados (WebAudio)
│   ├── i18n.js                 textos en español e inglés (juego y explorador)
│   ├── zona.js                 port a JS del análisis de Giovanni (Tu zona)
│   ├── custom.js               carga la zona guardada antes del juego
│   ├── lab.js                  laboratorio: trampas de ventana, imágenes NASA GIBS, sonificación
│   ├── glosario.js             glosario emergente de términos técnicos
│   ├── card.js                 imagen PNG de la tarjeta para compartir
│   ├── personas.js             personajes locales y nombres de estaciones en quechua
│   ├── datos.html, datos.js    explorador: zoom, búsqueda, tabla, CSV
│   ├── ejemplos/rimac/         CSV reales de Giovanni para el ejemplo de Tu zona en un clic
│   └── data.js                 datos generados por build_data.py (no editar a mano)
├── build_data.py           Convierte data/ en web/data.js con el análisis estadístico
├── serve.py                Servidor local sin caché (python serve.py)
├── app.py                  Prototipo anterior en Streamlit
├── analisis/
│   ├── trend_analysis.py       anomalías, Mann-Kendall Hamed-Rao, Sen (núcleo)
│   ├── giovanni_trends.py      lee CSV de Giovanni, convierte unidades, tabla y gráficos
│   ├── appeears_trends.py      nieve y temperatura de superficie MODIS por punto
│   └── make_figures.py         figuras del README
├── descargas/
│   ├── power_download.py       series por punto de NASA POWER (sin clave)
│   └── merra2_download.py      recorte de MERRA-2 con earthaccess (requiere Earthdata Login)
├── data/
│   ├── giovanni/               4 series usadas en el juego
│   ├── giovanni_extra/         series revisadas y descartadas (TRMM, GLDAS 2.0, SWE)
│   └── appeears/               6 puntos MODIS de la Cordillera Blanca
└── docs/
    ├── img/                    figuras, diagramas y capturas
    └── resultados/             tablas de tendencias (CSV) y gráficos por variable
```

</details>

---

## Datos de la NASA utilizados

| Conjunto | Producto | Resolución | Acceso | DOI |
|---|---|---|---|---|
| Temperatura del aire a 2 m | MERRA-2 `M2TMNXSLV` v5.12.4 | 0.5° x 0.625° (~50 km), mensual | GES DISC, Giovanni | [10.5067/AP1B0BA5PD2K](https://doi.org/10.5067/AP1B0BA5PD2K) |
| Precipitación | GPM IMERG Final `GPM_3IMERGM` v07 | 0.1°, mensual | GES DISC, Giovanni | [10.5067/GPM/IMERG/3B-MONTH/07](https://doi.org/10.5067/GPM/IMERG/3B-MONTH/07) |
| Escorrentía subterránea y superficial | GLDAS Noah `GLDAS_NOAH025_M` v2.1 | 0.25°, mensual | GES DISC, Giovanni | [10.5067/SXAVCZFAQLNO](https://doi.org/10.5067/SXAVCZFAQLNO) |
| Cobertura de nieve | MODIS Terra `MOD10A2` v6.1 | 500 m, 8 días | NSIDC DAAC, AppEEARS | [10.5067/MODIS/MOD10A2.061](https://doi.org/10.5067/MODIS/MOD10A2.061) |
| Temperatura de superficie | MODIS Terra `MOD11A2` v6.1 | 1 km, 8 días | LP DAAC, AppEEARS | [10.5067/MODIS/MOD11A2.061](https://doi.org/10.5067/MODIS/MOD11A2.061) |
| Agua subterránea, solo comparación (descartada) | GLDAS Noah `GLDAS_NOAH025_M` v2.0 | 0.25°, mensual | GES DISC, Giovanni | [10.5067/9SQ1B3ZXP2C5](https://doi.org/10.5067/9SQ1B3ZXP2C5) |
| Imágenes satelitales del Laboratorio | Capas GIBS `MODIS_Terra_CorrectedReflectance_TrueColor` y `MODIS_Terra_NDSI_Snow_Cover` | 250 m a 500 m, diarias | [NASA GIBS](https://www.earthdata.nasa.gov/gibs) (WMS) | solo imágenes, no entran en la estadística |


### Cómo citar los conjuntos de datos

- Global Modeling and Assimilation Office (GMAO) (2015). *MERRA-2 tavgM_2d_slv_Nx: 2d, Monthly mean, Time-Averaged, Single-Level, Assimilation, Single-Level Diagnostics V5.12.4.* NASA GES DISC. https://doi.org/10.5067/AP1B0BA5PD2K
- Huffman, G. J., Stocker, E. F., Bolvin, D. T., Nelkin, E. J. y Tan, J. (2023). *GPM IMERG Final Precipitation L3 1 month 0.1 degree x 0.1 degree V07.* NASA GES DISC. https://doi.org/10.5067/GPM/IMERG/3B-MONTH/07
- Beaudoing, H. y Rodell, M. (2020). *GLDAS Noah Land Surface Model L4 monthly 0.25 x 0.25 degree, Version 2.1.* NASA GES DISC. https://doi.org/10.5067/SXAVCZFAQLNO
- Beaudoing, H. y Rodell, M. (2019). *GLDAS Noah Land Surface Model L4 monthly 0.25 x 0.25 degree, Version 2.0.* NASA GES DISC. https://doi.org/10.5067/9SQ1B3ZXP2C5 (solo para la comparación 2.0 vs 2.1, descartada)
- Hall, D. K. y Riggs, G. A. (2021). *MODIS/Terra Snow Cover 8-Day L3 Global 500m SIN Grid, Version 61.* NASA NSIDC DAAC. https://doi.org/10.5067/MODIS/MOD10A2.061
- Wan, Z., Hook, S. y Hulley, G. (2021). *MODIS/Terra Land Surface Temperature/Emissivity 8-Day L3 Global 1km SIN Grid V061.* NASA LP DAAC. https://doi.org/10.5067/MODIS/MOD11A2.061

**Herramientas y software:** Python, pandas, SciPy, pyMannKendall, Matplotlib, Three.js, JavaScript puro (módulos ES), NASA Giovanni, NASA AppEEARS.

## Limitaciones

- MERRA-2 y GLDAS son **modelos alimentados con observaciones**, no mediciones directas. GLDAS no simula glaciares.
- Las celdas de 25 a 50 km mezclan nevados, valles y quebradas de la cuenca.
- La serie de lluvia es corta (2006–2025) y El Niño pesa mucho en ella.
- La nieve proviene de **un solo punto**. Para confirmarla harían falta más puntos en el borde del glaciar (4,800–5,200 m) o un análisis por área.
- La línea de nieve del juego es ilustrativa: unos 154 m más arriba por cada °C, según el gradiente típico de 6.5 °C/km.

## Próximos pasos

- [ ] Pedir 15–20 puntos MODIS en el borde del glaciar y sumar el satélite Aqua (`MYD10A2`) para confirmar la tendencia de nieve.
- [ ] Validar temperatura y lluvia con fuentes independientes (ERA5, CHIRPS) en el KNMI Climate Explorer.
- [ ] Comparar con caudales medidos del río Santa (estaciones de la ANA) y con los inventarios de glaciares del INAIGEM.
- [x] Permitir que el jugador cargue su propia zona (Tu zona, con CSV de Giovanni).
- [ ] Descargar los datos directamente desde las API de la NASA dentro del juego, sin pasar por Giovanni.

## Equipo

**Fuerza Espacial**

| Nombre | Rol |
|---|---|
| Franco Pacheco | Análisis de datos y front-end: selección y validación de datos de la NASA (GLDAS, IMERG, MODIS), gráficos del Laboratorio |
| Irán Alvarez | Análisis de datos y front-end: estadística de tendencias (Mann-Kendall, pendiente de Sen), explorador de datos y guía docente |
| Ruben Coorahua | Análisis de datos y front-end: procesamiento de datos de Giovanni, lógica del juego 3D e integración |
| Sofía Herrera | Análisis de datos y front-end: análisis de El Niño y cobertura de nieve, textos de las pistas y glosario |
| Alejandro Chipayo | Front-end: interfaz, diseño adaptable, controles táctiles y accesibilidad |
| Angello Zuloaga | Front-end: escenario 3D, personajes y animaciones |

## Referencias

- Hamed, K. H. y Rao, A. R. (1998). A modified Mann-Kendall trend test for autocorrelated data. *Journal of Hydrology*, 204(1-4), 182-196. https://doi.org/10.1016/S0022-1694(97)00125-X
- Hussain, M. M. y Mahmud, I. (2019). pyMannKendall: a python package for non parametric Mann Kendall family of trend tests. *Journal of Open Source Software*, 4(39), 1556. https://doi.org/10.21105/joss.01556
- Kendall, M. G. (1975). *Rank Correlation Methods*. Griffin, London.
- Mann, H. B. (1945). Nonparametric tests against trend. *Econometrica*, 13(3), 245-259. https://doi.org/10.2307/1907187
- Sen, P. K. (1968). Estimates of the regression coefficient based on Kendall's tau. *Journal of the American Statistical Association*, 63(324), 1379-1389. https://doi.org/10.1080/01621459.1968.10480934
- Weatherhead, E. C. et al. (1998). Factors affecting the detection of trends: statistical considerations and applications to environmental data. *Journal of Geophysical Research: Atmospheres*, 103(D14), 17149-17161. https://doi.org/10.1029/98JD00995

## Agradecimientos

- Datos de NASA GES DISC, NASA LP DAAC y NASA NSIDC DAAC, vía Giovanni y AppEEARS.
- Reconocemos el uso de imágenes proporcionadas por los servicios Global Imagery Browse Services (GIBS) de la NASA, parte del Earth Science Data and Information System (ESDIS) de la NASA.
- Bibliotecas: [Three.js](https://threejs.org/), [pyMannKendall](https://github.com/mmhs013/pyMannKendall), SciPy, pandas, Matplotlib.
- Creado para el NASA Space Apps Challenge 2026. La NASA no respalda este proyecto. Space Apps es un hackatón internacional organizado por la NASA; el proyecto usa datos abiertos de la NASA bajo su política de datos públicos.

<div align="center"><sub>Hecho para NASA Space Apps Challenge 2026 &nbsp;·&nbsp; Equipo Fuerza Espacial</sub></div>
