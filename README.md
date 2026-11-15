# Detective del Clima Andino

**NASA Space Apps Challenge 2026 · Reto: _Be an Earth System Trend Detective_**

Un juego 3D en primera persona en el navegador para descubrir, con datos abiertos de la NASA, si el agua de la cuenca alta del río Santa (Cordillera Blanca, Áncash, Perú) está cambiando de verdad.

Recorres el valle con Inti, el guardián del río, y en cada una de las 4 estaciones primero predices qué pasó y después ves lo que dicen los datos. Al final, una máquina del tiempo muestra cuánto sube la línea de nieve con el calentamiento. El explorador de datos permite revisar cada serie a fondo.

## Qué encontramos

| Variable (fuente) | Periodo | Cambio | ¿Significativo? |
|---|---|---|---|
| Temperatura del aire a 2 m (MERRA-2) | 1981–2025 | +1.2 °C (8.9 → 10.1 °C) | Sí (p < 0.001) |
| Lluvia (GPM IMERG) | 2006–2025 | −33 % | Sí (p = 0.018) |
| Agua subterránea / caudal base (GLDAS Noah 2.1) | 2000–2025 | −35 % | Sí (p < 0.001) |
| Escorrentía superficial (GLDAS Noah 2.1) | 2000–2025 | sin cambio claro | No (p = 0.48) |

**Método:** a cada mes se le resta su promedio histórico para quitar las estaciones. Después aplicamos la prueba de Mann-Kendall con la corrección de Hamed-Rao por autocorrelación y calculamos la pendiente de Sen con su intervalo de confianza del 95 %.

## Cómo correrlo

```bash
python -m http.server 8765 --bind 127.0.0.1 -d web
```

- Juego: http://127.0.0.1:8765
- Explorador de datos: http://127.0.0.1:8765/datos.html

No necesita internet: Three.js, las texturas, el cielo y el personaje están dentro de `web/`. Solo las fuentes tipográficas se cargan de Google Fonts.

## Actualizar los datos

1. En [NASA Giovanni](https://giovanni.gsfc.nasa.gov/giovanni/) elige una variable mensual y dibuja la zona de estudio.
2. Usa *Time Series, Area-Averaged* y descarga el CSV en `data/`.
3. Regenera los datos del juego:

```bash
pip install -r requirements.txt
python build_data.py      # genera web/data.js
```

## Estructura

| Ruta | Qué es |
|---|---|
| `web/index.html`, `web/game.js` | Juego 3D (Three.js): valle, Inti, estaciones, pistas y final |
| `web/datos.html`, `web/datos.js` | Explorador de datos: zoom, búsqueda, comparación, tabla y descarga CSV |
| `web/icons.js` | Íconos SVG propios |
| `build_data.py` | Convierte los CSV de Giovanni en `web/data.js` |
| `trend_analysis.py`, `giovanni_trends.py` | Análisis estadístico (anomalías, Mann-Kendall Hamed-Rao, Sen) |
| `data/` | Series originales descargadas de Giovanni |
| `app.py` | Prototipo anterior en Streamlit |

## Limitaciones

- MERRA-2 y GLDAS son modelos alimentados con observaciones, no mediciones directas. GLDAS no simula glaciares.
- Las celdas son de 25 a 60 km, así que mezclan nevados, valles y quebradas.
- La serie de lluvia es corta, y El Niño pesa mucho en ella.
- La línea de nieve del juego es ilustrativa: unos 150 m más arriba por cada °C.

## Créditos

- **Datos:** NASA GES DISC (Giovanni), con MERRA-2, GPM IMERG y GLDAS.
- **Texturas y cielo panorámico:** [Poly Haven](https://polyhaven.com) (CC0).
- **Motor 3D:** [Three.js](https://threejs.org) (MIT).
- **Personaje:** modelo *Xbot* de los ejemplos de Three.js, derivado de Mixamo. Revisar su licencia antes de un uso comercial.
