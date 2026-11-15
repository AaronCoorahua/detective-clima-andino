"""
Lee CSV de Giovanni ("Time Series, Area-Averaged"), los pasa a series mensuales
con unidades legibles y aplica el análisis de tendencia de trend_analysis.py
(anomalías sin estacionalidad + Mann-Kendall Hamed-Rao + pendiente de Sen).

    python giovanni_trends.py carpeta_o_archivos*.csv --out resultados

Salidas en --out:
    resumen_tendencias.csv     una fila por variable
    series_mensuales.csv       todas las series alineadas por mes
    trend_<variable>.png       serie de anomalías con la recta de Sen
    panel_cuenca.png           las variables principales en un solo gráfico
"""

import argparse
import glob
import io
import re
from pathlib import Path

import numpy as np
import pandas as pd

from trend_analysis import series_trend

# Conversión de unidades por variable (clave = fragmento del nombre de Giovanni).
# Se convierte a unidades fáciles de explicar. Verificar con la documentación de cada producto.
UNITS = {
    "T2M":           ("Temperatura del aire a 2 m (MERRA-2)", "°C",     lambda v: v - 273.15),
    "IMERGM":        ("Precipitación (GPM IMERG mensual)",    "mm/día", lambda v: v * 24),     # mm/h
    "TRMM_3B42":     ("Precipitación (TRMM 3B42)",            "mm/día", lambda v: v * 24),     # mm/h
    "SWE_inst":      ("Nieve: agua equivalente (GLDAS)",      "mm",     lambda v: v),          # kg/m2 = mm
    "Qsb_acc":       ("Escorrentía subterránea (GLDAS)",      "mm/día", lambda v: v * 8),      # kg/m2 por 3 h
    "Qs_acc":        ("Escorrentía superficial (GLDAS)",      "mm/día", lambda v: v * 8),      # kg/m2 por 3 h
}


def read_giovanni(path: str) -> tuple[str, pd.Series]:
    """Devuelve (nombre_variable, serie mensual) de un CSV de Giovanni."""
    text = Path(path).read_text()
    lines = text.splitlines()
    fill = None
    for ln in lines:
        if ln.startswith("Fill Value"):
            fill = float(ln.split(",")[-1])
        if ln.lower().startswith("time,"):
            break
    start = next(i for i, ln in enumerate(lines) if ln.lower().startswith("time,"))
    df = pd.read_csv(io.StringIO("\n".join(lines[start:])), skipinitialspace=True)
    df.columns = [c.strip() for c in df.columns]
    col = df.columns[1]
    s = pd.Series(df[col].values, index=pd.to_datetime(df["time"]), name=col).astype(float)
    if fill is not None:
        s = s.mask(np.isclose(s, fill) | (s.abs() >= abs(fill) * 0.999))
    # Datos sub-mensuales (p. ej. TRMM 3-horario) -> promedio mensual
    s = s.resample("MS").mean()
    return col, s


def describe(col: str):
    for key in sorted(UNITS, key=len, reverse=True):  # Qsb_acc antes que Qs_acc
        if key in col:
            return UNITS[key]
    return (col, "unidades originales", lambda v: v)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("inputs", nargs="+", help="CSV de Giovanni o carpetas")
    ap.add_argument("--out", default="resultados")
    ap.add_argument("--alpha", type=float, default=0.05)
    ap.add_argument("--min-months", type=int, default=120, help="mínimo de meses para analizar")
    a = ap.parse_args()

    files = []
    for p in a.inputs:
        files += sorted(glob.glob(str(Path(p) / "*.csv"))) if Path(p).is_dir() else [p]
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)

    rows, series = [], {}
    for f in files:
        col, raw = read_giovanni(f)
        label, unit, conv = describe(col)
        m = re.search(r"GLDAS_NOAH025_M_(\d)_(\d)", col)
        if m:
            label = label.replace("(GLDAS)", f"(GLDAS {m.group(1)}.{m.group(2)})")
        s = conv(raw).dropna()
        series[label] = s
        if len(s) < a.min_months:
            print(f"[omitida] {label}: solo {len(s)} meses")
            continue
        r = series_trend(s, a.alpha)
        rows.append({
            "variable": label, "unidad": unit,
            "inicio": s.index.min().strftime("%Y-%m"), "fin": s.index.max().strftime("%Y-%m"),
            "meses": r["n_months"], "media": s.mean(),
            "tendencia": r["trend"], "significativa": r["significant"], "p_valor": r["p_value"],
            "sen_por_decada": r["sen_slope_per_decade"],
            "ic_bajo": r["ci_low_per_decade"], "ic_alto": r["ci_high_per_decade"],
            "cambio_pct_por_decada": 100 * r["sen_slope_per_decade"] / s.mean() if s.mean() else np.nan,
        })
        plot_series(label, unit, r, out, a.alpha)

    summary = pd.DataFrame(rows)
    summary.to_csv(out / "resumen_tendencias.csv", index=False)
    pd.DataFrame(series).to_csv(out / "series_mensuales.csv")
    pd.set_option("display.width", 200)
    print(summary[["variable", "inicio", "fin", "tendencia", "significativa", "p_valor",
                   "sen_por_decada", "unidad", "cambio_pct_por_decada"]].round(4).to_string(index=False))
    plot_panel(series, out)


def slug(s):
    return re.sub(r"[^A-Za-z0-9]+", "_", s).strip("_")


def plot_series(label, unit, r, out, alpha):
    import matplotlib; matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    a = r["anomalies"]; t = np.arange(len(a)); m = r["sen_slope_per_decade"] / 120
    b = np.nanmedian(a.values - m * t)
    color = "#c0392b" if r["significant"] else "#7f8c8d"
    fig, ax = plt.subplots(figsize=(11, 3.8))
    ax.axhline(0, color="k", lw=0.5)
    ax.plot(a.index, a.values, lw=0.8, alpha=0.5, label="anomalía mensual")
    ax.plot(a.index, a.rolling(12, center=True).mean(), lw=2, label="media móvil 12 meses")
    ax.plot(a.index, b + m * t, "--", color=color, lw=2,
            label=f"Sen: {r['sen_slope_per_decade']:+.3g} {unit}/década")
    verdict = "significativa" if r["significant"] else "no significativa"
    ax.set_title(f"{label} — tendencia {verdict} (p={r['p_value']:.3g}, α={alpha})")
    ax.set_ylabel(f"anomalía ({unit})"); ax.legend(loc="upper left", fontsize=8)
    plt.tight_layout(); plt.savefig(out / f"trend_{slug(label)}.png", dpi=150); plt.close()


def plot_panel(series, out):
    import matplotlib; matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    keys = [k for k in series if "TRMM" not in k]
    fig, axes = plt.subplots(len(keys), 1, figsize=(11, 2.2 * len(keys)), sharex=True)
    for ax, k in zip(np.atleast_1d(axes), keys):
        s = series[k]
        ax.plot(s.index, s.values, lw=0.7, alpha=0.6)
        ax.plot(s.index, s.rolling(12, center=True).mean(), lw=2)
        ax.set_title(k, fontsize=9, loc="left")
    fig.suptitle("Cuenca alta del río Santa — series mensuales y media móvil de 12 meses")
    plt.tight_layout(); plt.savefig(out / "panel_cuenca.png", dpi=150); plt.close()


if __name__ == "__main__":
    main()
