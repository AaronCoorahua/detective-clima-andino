"""
Convierte los CSV de Giovanni (data/*.csv) en web/data.js para el juego 3D.

    python build_data.py

Usa el mismo análisis que trend_analysis.py (anomalías sin estacionalidad,
Mann-Kendall Hamed-Rao y pendiente de Sen) y lo traduce a lenguaje simple:
valor "antes" y "ahora" según la línea de tendencia, cambio total y certeza.
"""

import json
from pathlib import Path

import numpy as np

from giovanni_trends import describe, read_giovanni
from trend_analysis import series_trend

ROOT = Path(__file__).parent
ALPHA = 0.05

# Clave Giovanni -> datos de la estación del juego. Conversión a unidades "humanas".
VARS = {
    "T2M": dict(id="temp", order=0, name="Temperatura", station="Estación del Glaciar",
                unit="°C", per_year=False, noun="la temperatura",
                more="más calor", less="menos calor"),
    "IMERGM": dict(id="rain", order=1, name="Lluvia", station="Estación de las Nubes",
                   unit="mm al año", per_year=True, noun="la lluvia",
                   more="más lluvia", less="menos lluvia"),
    "SWE_inst": dict(id="snow", order=2, name="Nieve", station="Estación de la Nieve",
                     unit="mm", per_year=False, noun="la nieve",
                     more="más nieve", less="menos nieve"),
    "Qsb_acc": dict(id="ground", order=3, name="Agua subterránea", station="El Manantial",
                    unit="mm al año", per_year=True, noun="el agua del subsuelo que llega al río",
                    more="más agua del subsuelo", less="menos agua del subsuelo"),
    "Qs_acc": dict(id="runoff", order=4, name="Agua de las tormentas", station="El Puente",
                   unit="mm al año", per_year=True, noun="el agua que baja tras las lluvias",
                   more="más agua de tormentas", less="menos agua de tormentas"),
}


def key_of(col):
    return next((k for k in sorted(VARS, key=len, reverse=True) if k in col), None)


def certainty(p):
    """p-valor -> nivel de certeza de 1 a 5 (para mostrar como puntos)."""
    for level, cut in ((5, 0.001), (4, 0.01), (3, 0.05), (2, 0.2)):
        if p < cut:
            return level
    return 1


def years_needed(anom):
    a = anom.dropna().values
    n = len(a)
    t = np.arange(n)
    b, c = np.polyfit(t, a, 1)
    res = a - (b * t + c)
    sd = res.std(ddof=2)
    r1 = float(np.clip(np.corrcoef(res[:-1], res[1:])[0, 1], 0, 0.95))
    if b == 0:
        return None
    n_req = (12 * (1.96 * sd / abs(b)) ** 2 * (1 + r1) / (1 - r1)) ** (1 / 3)
    return max(0.0, (n_req - n) / 12)


def giovanni_url(path):
    for ln in Path(path).read_text(encoding="utf-8", errors="replace").splitlines()[:12]:
        if ln.startswith("URL to Reproduce Results"):
            return ln.split(":,", 1)[1].strip().strip('"')
    return None


def build(path):
    col, raw = read_giovanni(str(path))
    key = key_of(col)
    if key is None:
        return None
    label, unit, conv = describe(col)
    s = conv(raw).dropna()
    if len(s) < 120:
        return None
    r = series_trend(s, ALPHA)
    info = VARS[key]
    k = 365.25 if info["per_year"] else 1.0  # mm/día -> mm al año

    # Línea de tendencia de Sen en unidades originales (nivel medio + pendiente).
    a = r["anomalies"]
    n = len(a)
    t = np.arange(n)
    m = r["sen_slope_per_decade"] / 120
    tc = (n - 1) / 2
    level = float(s.loc[a.index].mean()) + float(np.nanmedian(a.values - m * (t - tc)))
    before = (level + m * (0 - tc)) * k
    now = (level + m * (n - 1 - tc)) * k

    yearly = s.groupby(s.index.year).agg(["mean", "count"])
    yearly = yearly[yearly["count"] >= (12 if info["per_year"] else 9)]
    annual = [[int(y), round(float(v) * k, 3)] for y, v in yearly["mean"].items()]

    # Serie mensual en unidades humanas: °C o mm caídos/escurridos en el mes.
    days = s.index.days_in_month.values if info["per_year"] else np.ones(len(s))
    month_vals = s.values * days
    clim = s.groupby(s.index.month).transform("mean").values * days
    monthly = [[d.strftime("%Y-%m"), round(float(v), 3), round(float(v - c), 3)]
               for d, v, c in zip(s.index, month_vals, clim)]

    sig = bool(r["significant"])
    direction = ("up" if r["trend"] == "increasing" else "down") if sig else "flat"
    out = dict(
        key=key, **{x: info[x] for x in ("id", "order", "name", "station", "unit", "noun", "more", "less")},
        source=label, start=int(s.index.min().year), end=int(s.index.max().year),
        before=round(before, 2), now=round(now, 2),
        change=round(now - before, 2),
        change_pct=round(100 * (now - before) / before, 1) if before else None,
        per_decade=round(r["sen_slope_per_decade"] * k, 4),
        p=float(r["p_value"]), significant=sig, direction=direction,
        certainty=certainty(r["p_value"]),
        years_needed=None if sig else (lambda y: None if y is None else round(y))(years_needed(a)),
        annual=annual, monthly=monthly, url=giovanni_url(path),
        unit_month="°C" if not info["per_year"] else "mm en el mes",
        unit_year="°C" if not info["per_year"] else "mm al año",
    )
    return out


def main():
    items = [v for v in (build(f) for f in sorted((ROOT / "data").glob("*.csv"))) if v]
    items.sort(key=lambda v: v["order"])
    dest = ROOT / "web" / "data.js"
    dest.write_text("// Generado por build_data.py — no editar a mano.\nwindow.CASE = "
                    + json.dumps({"vars": items}, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    for v in items:
        print(f"{v['name']:<24} {v['start']}-{v['end']}  {v['before']:>9.2f} -> {v['now']:>9.2f} {v['unit']:<10} "
              f"{v['direction']:<5} p={v['p']:.4f} certeza={v['certainty']} faltan={v['years_needed']}")
    print(f"-> {dest}")


if __name__ == "__main__":
    main()
