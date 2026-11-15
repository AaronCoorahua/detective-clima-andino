import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import pymannkendall as mk
from scipy import stats

ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT / "analisis"))

from giovanni_trends import describe, read_giovanni  # noqa: E402
from trend_analysis import series_trend  # noqa: E402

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
        per_year=info["per_year"],
    )
    return out


# ------------------------------------------------------------- nieve (AppEEARS)
SNOW_POINT = "CB5"          # punto en el borde del glaciar (-9.90, -77.19)
DRY = [5, 6, 7, 8, 9]       # época seca
APPEEARS_URL = "https://appeears.earthdatacloud.nasa.gov/"


def build_snow():
    files = sorted((ROOT / "data" / "appeears").glob("*MOD10A2*results.csv"))
    if not files:
        return None
    df = pd.read_csv(files[0], parse_dates=["Date"])
    c = "MOD10A2_061_Maximum_Snow_Extent"          # 200 nieve, 25 sin nieve, 50 nube
    d = df[(df.ID == SNOW_POINT) & df[c].isin([25, 200]) & df.Date.dt.year.between(2001, 2025)].copy()
    d["s"] = (d[c] == 200) * 100.0
    d = d.set_index("Date")

    # Indicador principal: % de composites despejados con nieve en la época seca, por año.
    dry = d[d.index.month.isin(DRY)].s
    g = dry.groupby(dry.index.year).agg(["mean", "count"])
    annual_s = g[g["count"] >= 4]["mean"]
    r = mk.hamed_rao_modification_test(annual_s.values, alpha=ALPHA)
    yrs = annual_s.index.values.astype(float)
    sen = stats.theilslopes(annual_s.values, yrs)
    yc = (yrs[0] + yrs[-1]) / 2
    level = float(np.median(annual_s.values - sen.slope * (yrs - yc)))
    before = level + sen.slope * (yrs[0] - yc)
    now = level + sen.slope * (yrs[-1] - yc)

    # Serie mensual (para el explorador) y su línea de Sen sobre anomalías.
    s = d.s.resample("MS").mean().reindex(pd.date_range("2001-01-01", "2025-12-01", freq="MS"))
    rm = series_trend(s, ALPHA)
    a = rm["anomalies"]
    t = np.arange(len(a))
    m = rm["sen_slope_per_decade"] / 120
    tc = (len(a) - 1) / 2
    lvl_m = float(s.loc[a.index].mean()) + float(np.nanmedian(a.values - m * (t - tc)))
    clim = s.groupby(s.index.month).transform("mean")
    monthly = [[i.strftime("%Y-%m"), round(float(v), 2), round(float(v - c_), 2)]
               for i, v, c_ in zip(s.index, s.values, clim.values) if not np.isnan(v)]

    sig = bool(r.h)
    lat, lon = df.loc[df.ID == SNOW_POINT, ["Latitude", "Longitude"]].iloc[0]
    return dict(
        key="MOD10A2", id="snow", order=2, name="Nieve", station="Estación de la Nieve",
        unit="% con nieve", noun="la nieve en el borde del glaciar en época seca",
        more="más nieve", less="menos nieve",
        source=f"Cobertura de nieve MODIS Terra MOD10A2 v6.1 (AppEEARS), punto {SNOW_POINT} "
               f"({lat:.2f}, {lon:.2f}) en el borde del glaciar",
        start=int(annual_s.index.min()), end=int(annual_s.index.max()),
        before=round(before, 1), now=round(now, 1), change=round(now - before, 1),
        change_pct=round(100 * (now - before) / before, 1) if before else None,
        per_decade=round(sen.slope * 10, 2), p=float(r.p), significant=sig,
        direction=("up" if r.trend == "increasing" else "down") if sig else "flat",
        certainty=min(certainty(r.p), 2),     # un solo punto: certeza baja a propósito
        evidence="indicio",
        note=(f"Es un solo punto de 500 m en el borde del glaciar. Los otros 5 puntos que medimos "
              f"están cubiertos de nieve casi todo el año, así que no muestran cambio. Con datos "
              f"mensuales la tendencia no llega a ser significativa (p={rm['p_value']:.2f})."),
        years_needed=None,
        annual=[[int(y), round(float(v), 1)] for y, v in annual_s.items()],
        monthly=monthly, trend_month=[round(lvl_m - m * tc, 2), round(lvl_m + m * tc, 2)],
        url=APPEEARS_URL, url_label="Reproducir en NASA AppEEARS",
        foot=("Fuente: MODIS Terra MOD10A2 v6.1 (máxima extensión de nieve en 8 días), descargado de "
              "NASA AppEEARS. Solo se cuentan los compuestos sin nubes. Tendencia: Mann-Kendall con "
              "corrección de Hamed-Rao y pendiente de Sen sobre el % anual de la época seca (mayo-septiembre)."),
        unit_month="% con nieve", unit_year="% con nieve (may-sep)", per_year=False,
    )


def main():
    items = [v for v in (build(f) for f in sorted((ROOT / "data" / "giovanni").glob("*.csv"))) if v]
    snow = build_snow()
    if snow:
        items = [v for v in items if v["id"] != "snow"] + [snow]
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
