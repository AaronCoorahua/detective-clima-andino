import json
import re
import sys
from pathlib import Path

import matplotlib
import matplotlib.ticker

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "analisis"))
from giovanni_trends import read_giovanni  # noqa: E402
from trend_analysis import anomalies  # noqa: E402

OUT = ROOT / "docs" / "img"
OUT.mkdir(parents=True, exist_ok=True)

SURF, INK, INK2, GRID = "#fcfcfb", "#0b0b0b", "#52514e", "#e6e5e1"
BLUE, ORANGE = "#2a78d6", "#eb6834"
plt.rcParams.update({
    "figure.facecolor": SURF, "axes.facecolor": SURF, "savefig.facecolor": SURF,
    "axes.edgecolor": GRID, "axes.labelcolor": INK2, "xtick.color": INK2, "ytick.color": INK2,
    "axes.grid": True, "grid.color": GRID, "grid.linewidth": 0.8, "axes.axisbelow": True,
    "axes.spines.top": False, "axes.spines.right": False, "font.size": 10,
    "axes.titlesize": 11, "axes.titleweight": "bold", "axes.titlecolor": INK,
    "axes.titlelocation": "left",
})


def load_case():
    txt = (ROOT / "web" / "data.js").read_text(encoding="utf-8")
    return {v["id"]: v for v in json.loads(re.search(r"window\.CASE = (.*);\s*$", txt, re.S).group(1))["vars"]}


def pfmt(p):
    return "p < 0.001" if p < 0.001 else f"p = {p:.3f}"


def verdict(v):
    if v.get("evidence"):
        return "indicio"
    return "significativo" if v["significant"] else "sin tendencia clara"


def fig_tendencias(case):
    ids = ["temp", "rain", "ground", "runoff"]
    fig, axs = plt.subplots(2, 2, figsize=(11, 6.6))
    for ax, i in zip(axs.flat, ids):
        v = case[i]
        yrs = np.array([a[0] for a in v["annual"]])
        val = np.array([a[1] for a in v["annual"]])
        ax.plot(yrs, val, "-", color=BLUE, lw=2, marker="o", ms=4,
                markeredgecolor=SURF, markeredgewidth=1.2)
        tc = INK if v["significant"] else INK2
        ax.plot([v["start"], v["end"]], [v["before"], v["now"]], "--", color=tc, lw=1.6)
        ax.set_title(f"{v['name']} · {v['source'].split('(')[-1].rstrip(')')}")
        ax.set_ylabel(v["unit_year"])
        ax.xaxis.set_major_locator(matplotlib.ticker.MaxNLocator(integer=True, nbins=6))
        cambio = (f"{v['change']:+.1f} °C" if i == "temp" else f"{v['change_pct']:+.0f} %")
        ax.text(0.99, 0.95, f"{cambio} · {pfmt(v['p'])} · {verdict(v)}", transform=ax.transAxes,
                ha="right", va="top", fontsize=9, color=tc,
                bbox=dict(boxstyle="round,pad=0.3", fc=SURF, ec=GRID))
    fig.suptitle("Cuenca alta del río Santa: promedio anual (línea) y tendencia de Sen (guiones)",
                 x=0.01, ha="left", fontsize=12, fontweight="bold", color=INK)
    fig.tight_layout(rect=(0, 0, 1, 0.95))
    fig.savefig(OUT / "tendencias.png", dpi=160)
    plt.close(fig)


def fig_nieve():
    f = next((ROOT / "data" / "appeears").glob("*MOD10A2*results.csv"))
    df = pd.read_csv(f, parse_dates=["Date"])
    c = "MOD10A2_061_Maximum_Snow_Extent"
    d = df[df[c].isin([25, 200]) & df.Date.dt.year.between(2001, 2025) & df.Date.dt.month.isin([5, 6, 7, 8, 9])].copy()
    d["snow"] = (d[c] == 200) * 100.0
    t = d.groupby([d.Date.dt.year, "ID"]).snow.mean().unstack()
    alto = t.drop(columns="CB5").mean(axis=1)
    borde = t["CB5"]
    fig, ax = plt.subplots(figsize=(10, 4.2))
    ax.plot(alto.index, alto.values, "-", color=INK2, lw=2, marker="o", ms=4, markeredgecolor=SURF)
    ax.plot(borde.index, borde.values, "-", color=BLUE, lw=2, marker="o", ms=5, markeredgecolor=SURF)
    for s, lab, col in ((alto, "5 puntos altos (promedio): siempre nevados", INK2),
                        (borde, "Borde del glaciar (CB5)", BLUE)):
        ax.annotate(lab, (s.index[-1], s.values[-1]), xytext=(8, 0), textcoords="offset points",
                    va="center", color=INK, fontsize=9)
    ax.set_xlim(2000.5, 2032.5)
    ax.set_xticks(range(2001, 2026, 4))
    ax.set_ylim(-3, 105)
    ax.set_ylabel("% de semanas despejadas con nieve\n(mayo–septiembre)")
    ax.set_title("Nieve en época seca vista por MODIS (MOD10A2): solo el borde del glaciar muestra cambio")
    fig.tight_layout()
    fig.savefig(OUT / "nieve_modis.png", dpi=160)
    plt.close(fig)


def fig_gldas():
    def serie(folder, pat):
        f = next((ROOT / "data" / folder).glob(pat))
        _, s = read_giovanni(str(f))
        return anomalies(s.dropna() * 8)        # kg/m² por 3 h -> mm/día
    v20 = serie("giovanni_extra", "*GLDAS_NOAH025_M_2_0_Qsb*")
    v21 = serie("giovanni", "*GLDAS_NOAH025_M_2_1_Qsb*")
    a, b = v20.loc["2000":"2014"], v21.loc["2000":"2014"]
    a, b = a.align(b, join="inner")
    r = np.corrcoef(a, b)[0, 1]
    fig, ax = plt.subplots(figsize=(10, 3.8))
    ax.plot(a.index, a.values, color=INK2, lw=1.6)
    ax.plot(b.index, b.values, color=ORANGE, lw=1.6)
    ax.legend(["GLDAS 2.0", "GLDAS 2.1"], frameon=False, loc="upper right", fontsize=9)
    ax.set_ylabel("anomalía, mm/día")
    ax.set_title(f"Agua subterránea en los años que se solapan (2000–2014): correlación r = {r:.2f}. "
                 "Por eso no unimos las dos versiones.")
    fig.tight_layout()
    fig.savefig(OUT / "gldas_versiones.png", dpi=160)
    plt.close(fig)
    return r


if __name__ == "__main__":
    case = load_case()
    fig_tendencias(case)
    fig_nieve()
    r = fig_gldas()
    print(f"Figuras en {OUT} (r GLDAS 2.0 vs 2.1 = {r:.2f})")
