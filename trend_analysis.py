"""
Análisis de tendencia para el reto "Be an Earth System Trend Detective".

1) Serie de un punto (CSV de power_download.py):
    python trend_analysis.py series data/power/Huaraz.csv --param T2M

2) Mapa de tendencia por píxel (NetCDF de merra2_download.py):
    python trend_analysis.py grid data/merra2_T2M_peru.nc --var T2M

Método:
- Quita el ciclo estacional restando la climatología de cada mes (anomalías).
- Mann-Kendall modificado de Hamed-Rao (corrige la autocorrelación, que en
  series mensuales infla la significancia) y pendiente de Sen.
- Reporta la pendiente por década, el p-valor y el intervalo de confianza.

    pip install pandas numpy scipy pymannkendall matplotlib xarray netCDF4
"""

import argparse

import numpy as np
import pandas as pd
import pymannkendall as mk
from scipy import stats


def anomalies(s: pd.Series) -> pd.Series:
    clim = s.groupby(s.index.month).transform("mean")
    return s - clim


def sen_ci(y: np.ndarray, alpha=0.05):
    """Pendiente de Sen con intervalo de confianza (Theil-Sen de scipy)."""
    x = np.arange(len(y))
    ok = ~np.isnan(y)
    res = stats.theilslopes(y[ok], x[ok], alpha=1 - alpha)
    return res.slope, res.low_slope, res.high_slope


def series_trend(s: pd.Series, alpha=0.05) -> dict:
    a = anomalies(s.dropna())
    r = mk.hamed_rao_modification_test(a.values, alpha=alpha)
    slope, lo, hi = sen_ci(a.values, alpha)
    per_decade = 120  # datos mensuales
    return {
        "n_months": len(a),
        "trend": r.trend,
        "significant": bool(r.h),
        "p_value": r.p,
        "sen_slope_per_decade": slope * per_decade,
        "ci_low_per_decade": lo * per_decade,
        "ci_high_per_decade": hi * per_decade,
        "anomalies": a,
    }


def run_series(path, param, alpha, plot):
    df = pd.read_csv(path, parse_dates=["date"])
    s = df[df["parameter"] == param].set_index("date")["value"]
    res = series_trend(s, alpha)
    site = df["site"].iloc[0] if "site" in df else path
    print(f"{site} · {param} · {res['n_months']} meses")
    print(f"  tendencia: {res['trend']}  (significativa: {res['significant']}, p={res['p_value']:.4f})")
    print(f"  pendiente de Sen: {res['sen_slope_per_decade']:+.3f} por década "
          f"[IC {100*(1-alpha):.0f}%: {res['ci_low_per_decade']:+.3f}, {res['ci_high_per_decade']:+.3f}]")

    if plot:
        import matplotlib.pyplot as plt
        a = res["anomalies"]
        t = np.arange(len(a))
        fig, ax = plt.subplots(figsize=(11, 4))
        ax.plot(a.index, a.values, lw=0.8, alpha=0.6, label="anomalía mensual")
        ax.plot(a.index, a.rolling(12, center=True).mean(), lw=2, label="media móvil 12 meses")
        intercept = np.nanmedian(a.values - (res["sen_slope_per_decade"] / 120) * t)
        ax.plot(a.index, intercept + (res["sen_slope_per_decade"] / 120) * t, "k--",
                label=f"Sen: {res['sen_slope_per_decade']:+.2f}/década")
        ax.set_title(f"{site} · {param} · p={res['p_value']:.3g}")
        ax.legend()
        plt.tight_layout()
        out = f"trend_{site}_{param}.png"
        plt.savefig(out, dpi=150)
        print(f"  gráfico: {out}")


def run_grid(path, var, alpha):
    import xarray as xr
    da = xr.open_dataarray(path) if var is None else xr.open_dataset(path)[var]
    da = da.groupby("time.month") - da.groupby("time.month").mean("time")

    def cell(y):
        if np.isnan(y).sum() > len(y) * 0.2:
            return np.array([np.nan, np.nan])
        r = mk.hamed_rao_modification_test(y[~np.isnan(y)], alpha=alpha)
        return np.array([r.slope * 120, r.p])

    out = xr.apply_ufunc(cell, da, input_core_dims=[["time"]], output_core_dims=[["stat"]],
                         vectorize=True, dask="allowed")
    out = out.assign_coords(stat=["slope_per_decade", "p_value"]).to_dataset("stat")
    out["significant"] = out["p_value"] < alpha
    dest = path.replace(".nc", "_trend.nc")
    out.to_netcdf(dest)
    frac = float(out["significant"].mean())
    print(f"Mapa de tendencia guardado en {dest}; {frac:.0%} de píxeles significativos")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="mode", required=True)
    s1 = sub.add_parser("series"); s1.add_argument("path"); s1.add_argument("--param", default="T2M")
    s1.add_argument("--no-plot", action="store_true")
    s2 = sub.add_parser("grid"); s2.add_argument("path"); s2.add_argument("--var", default=None)
    for s in (s1, s2):
        s.add_argument("--alpha", type=float, default=0.05)
    a = ap.parse_args()
    if a.mode == "series":
        run_series(a.path, a.param, a.alpha, not a.no_plot)
    else:
        run_grid(a.path, a.var, a.alpha)


if __name__ == "__main__":
    main()
