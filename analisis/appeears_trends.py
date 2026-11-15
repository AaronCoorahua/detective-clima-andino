import argparse
import glob
import os

import numpy as np
import pandas as pd
import pymannkendall as mk
from scipy import stats

DRY = [5, 6, 7, 8, 9]
MIN_CLEAR_SNOW = 4      # composites despejados mínimos por punto y año (época seca)
MIN_MONTHS_LST = 9      # meses con dato mínimos por año


def leer(carpeta, clave):
    f = glob.glob(os.path.join(carpeta, f"*{clave}*results.csv"))
    if not f:
        raise SystemExit(f"No encontré *{clave}*results.csv en {carpeta}")
    return pd.read_csv(f[0], parse_dates=["Date"])


def tendencia(y: pd.Series, alpha=0.05):
    y = y.dropna()
    r = mk.hamed_rao_modification_test(y.values, alpha=alpha)
    x = y.index.values.astype(float)
    sl = stats.theilslopes(y.values, x, alpha=1 - alpha)
    return dict(n_years=len(y), trend=r.trend, significant=bool(r.h), p_value=r.p,
                slope_per_decade=sl.slope * 10, ci_low=sl.low_slope * 10,
                ci_high=sl.high_slope * 10, mean=y.mean())


def nieve_anual(df):
    c = "MOD10A2_061_Maximum_Snow_Extent"
    d = df[(df.Date.dt.year.between(2001, 2025)) & df[c].isin([25, 200])].copy()
    d["year"] = d.Date.dt.year
    d = d[d.Date.dt.month.isin(DRY)]
    d["snow"] = (d[c] == 200).astype(float)
    g = d.groupby(["ID", "year"]).snow.agg(["mean", "count"])
    g = g[g["count"] >= MIN_CLEAR_SNOW]["mean"] * 100
    return g.unstack("ID")      # año x punto


def lst_anual(df):
    c = "MOD11A2_061_LST_Day_1km"
    d = df[(df.Date.dt.year.between(2001, 2025)) & (df[c] > 0)].copy()
    d["T"] = d[c] - 273.15
    d["year"], d["month"] = d.Date.dt.year, d.Date.dt.month
    m = d.groupby(["ID", "year", "month"])["T"].mean().reset_index()
    m["anom"] = m["T"] - m.groupby(["ID", "month"])["T"].transform("mean")
    a = m.groupby(["ID", "year"]).agg(anom=("anom", "mean"), n=("month", "nunique"))
    a = a[a.n >= MIN_MONTHS_LST]["anom"]
    return a.unstack("ID")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("carpeta")
    ap.add_argument("--out", default="resultados_appeears")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)

    nieve = nieve_anual(leer(a.carpeta, "MOD10A2"))
    lst = lst_anual(leer(a.carpeta, "MOD11A2"))

    filas = []
    series = {"Nieve época seca (% composites con nieve)": nieve,
              "Temperatura de superficie diurna (anomalía °C)": lst}
    for nombre, tab in series.items():
        prom = tab.mean(axis=1)
        r = tendencia(prom)
        r.update(variable=nombre, punto="PROMEDIO")
        filas.append(r)
        for p in tab.columns:
            rp = tendencia(tab[p])
            rp.update(variable=nombre, punto=p)
            filas.append(rp)
    res = pd.DataFrame(filas)[["variable", "punto", "n_years", "mean", "trend", "significant",
                               "p_value", "slope_per_decade", "ci_low", "ci_high"]]
    res.to_csv(os.path.join(a.out, "resumen_appeears.csv"), index=False)
    pd.concat({"nieve": nieve, "lst": lst}, axis=1).to_csv(os.path.join(a.out, "series_anuales.csv"))

    pd.set_option("display.width", 200)
    print(res.round(4).to_string(index=False))

    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    fig, axs = plt.subplots(1, 2, figsize=(12, 4))
    for ax, (nombre, tab) in zip(axs, series.items()):
        prom = tab.mean(axis=1).dropna()
        r = tendencia(prom)
        ax.plot(prom.index, prom.values, "o-", label="promedio de 6 puntos")
        sl = r["slope_per_decade"] / 10
        ic = np.median(prom.values - sl * prom.index.values)
        ax.plot(prom.index, ic + sl * prom.index.values, "k--",
                label=f"Sen {r['slope_per_decade']:+.2f}/década (p={r['p_value']:.3f})")
        ax.set_title(nombre, fontsize=10)
        ax.legend(fontsize=8)
    plt.tight_layout()
    plt.savefig(os.path.join(a.out, "tendencias_appeears.png"), dpi=150)


if __name__ == "__main__":
    main()
