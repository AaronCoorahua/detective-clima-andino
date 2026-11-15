"""
Detective del Clima Andino — prototipo para "Be an Earth System Trend Detective".

    pip install -r requirements.txt
    streamlit run app.py

Lee los CSV de Giovanni ("Time Series, Area-Averaged") que estén en data/,
aplica el análisis de trend_analysis.py y lo presenta como un caso de detective.
"""

import io
from pathlib import Path

import numpy as np
import pandas as pd
import plotly.graph_objects as go
import streamlit as st

from giovanni_trends import describe
from trend_analysis import series_trend

st.set_page_config(page_title="Detective del Clima Andino", page_icon="🕵️",
                   layout="wide", initial_sidebar_state="collapsed")

DATA_DIR = Path(__file__).parent / "data"
ALPHA = 0.05

# Información de juego por variable (clave = fragmento del nombre de Giovanni).
META = {
    "T2M": dict(icon="🌡️", short="Temperatura", color="#fb923c",
                q="la temperatura del aire",
                why="Más calor acelera el derretimiento de los glaciares y la evaporación."),
    "IMERGM": dict(icon="🌧️", short="Lluvia", color="#38bdf8",
                   q="la lluvia",
                   why="La lluvia recarga los ríos, los suelos y el agua subterránea."),
    "SWE_inst": dict(icon="❄️", short="Nieve", color="#e2e8f0",
                     q="la nieve acumulada",
                     why="La nieve es una reserva de agua que se libera en la época seca."),
    "Qsb_acc": dict(icon="💧", short="Agua subterránea", color="#2dd4bf",
                    q="el agua subterránea que llega al río (caudal base)",
                    why="El caudal base alimenta al río en los meses sin lluvia."),
    "Qs_acc": dict(icon="🌊", short="Escorrentía superficial", color="#a78bfa",
                   q="el agua que corre por la superficie después de llover",
                   why="Es el agua que llega al río justo después de las tormentas."),
}
GENERIC = dict(icon="📊", short=None, color="#a3e635", q="esta variable", why="")
ORDER = list(META)

STEPS = ["🗂️ 1 · El caso", "🔍 2 · Las pistas", "🧪 3 · Laboratorio", "⚖️ 4 · Veredicto"]
CHOICES = {"up": "⬆️ Sube", "down": "⬇️ Baja", "flat": "➖ Sin tendencia clara"}
PLACES = [  # coordenadas aproximadas, solo para orientar en el mapa
    ("Huaraz", -9.53, -77.53, "#f472b6"),
    ("Nevado Huascarán", -9.12, -77.60, "#e2e8f0"),
    ("Caraz", -9.05, -77.81, "#fbbf24"),
    ("C.H. Cañón del Pato", -8.83, -77.86, "#4ade80"),
]


# --------------------------------------------------------------------------- datos

def parse_giovanni(text: str):
    """Devuelve (columna, serie mensual, metadatos) de un CSV de Giovanni."""
    lines = text.splitlines()
    meta, start = {}, None
    for i, ln in enumerate(lines):
        if ln.lower().startswith("time,"):
            start = i
            break
        if ":," in ln:
            k, v = ln.split(":,", 1)
            meta[k.strip()] = v.strip().strip('"')
    if start is None:
        raise ValueError("no parece un CSV de Giovanni (no encontré la tabla 'time, ...')")
    df = pd.read_csv(io.StringIO("\n".join(lines[start:])), skipinitialspace=True)
    df.columns = [c.strip() for c in df.columns]
    col = df.columns[1]
    s = pd.Series(pd.to_numeric(df[col], errors="coerce").values,
                  index=pd.to_datetime(df["time"]), name=col)
    fill = next((float(v) for k, v in meta.items() if k.startswith("Fill Value")), None)
    if fill is not None:
        s = s.mask(np.isclose(s, fill) | (s.abs() >= abs(fill) * 0.999))
    return col, s.resample("MS").mean(), meta


def meta_key(col):
    return next((k for k in sorted(META, key=len, reverse=True) if k in col), None)


def analyze(text: str, name: str):
    col, raw, meta = parse_giovanni(text)
    label, unit, conv = describe(col)
    key = meta_key(col)
    s = conv(raw).dropna()
    if len(s) < 120:
        raise ValueError(f"solo tiene {len(s)} meses; se necesitan al menos 10 años")
    info = dict(META.get(key, GENERIC))
    info["short"] = info["short"] or label
    bbox = None
    if "User Bounding Box" in meta:
        try:
            bbox = [float(x) for x in meta["User Bounding Box"].split(",")]
        except ValueError:
            pass
    return dict(key=key or name, known=key is not None, label=label, unit=unit, s=s,
                r=series_trend(s, ALPHA), url=meta.get("URL to Reproduce Results"),
                bbox=bbox, file=name, **info)


@st.cache_data(show_spinner="Analizando los datos de la NASA…")
def load_case(stamp):
    out = []
    for f in sorted(DATA_DIR.glob("*.csv")):
        try:
            v = analyze(f.read_text(encoding="utf-8", errors="replace"), f.name)
        except Exception:
            continue
        if v["known"]:
            out.append(v)
    out.sort(key=lambda v: ORDER.index(v["key"]))
    return out


@st.cache_data(show_spinner=False)
def analyze_upload(data: bytes, name: str):
    return analyze(data.decode("utf-8", errors="replace"), name)


@st.cache_data(show_spinner=False)
def subset_trend(s: pd.Series, y0: int, y1: int):
    sub = s[(s.index.year >= y0) & (s.index.year <= y1)]
    return sub, series_trend(sub, ALPHA)


@st.cache_data(show_spinner=False)
def p_curve(s: pd.Series, y0: int):
    rows = []
    for y1 in range(y0 + 9, int(s.index.year.max()) + 1):
        sub = s[(s.index.year >= y0) & (s.index.year <= y1)]
        if len(sub) >= 108:
            r = series_trend(sub, ALPHA)
            rows.append((y1, max(r["p_value"], 1e-12), r["significant"]))
    return pd.DataFrame(rows, columns=["fin", "p", "sig"])


# ------------------------------------------------------------------ interpretación

def answer_of(r):
    if not r["significant"]:
        return "flat"
    return "up" if r["trend"] == "increasing" else "down"


def chance_text(p):
    return "menos de 0.1 %" if p < 0.001 else f"{p * 100:.1f} %"


def headline_change(v, r=None, s=None):
    """Cambio por década en lenguaje simple: (número grande, detalle)."""
    r = r or v["r"]
    s = v["s"] if s is None else s
    slope = r["sen_slope_per_decade"]
    detail = (f"{slope:+.3g} {v['unit']} por década · rango probable "
              f"{r['ci_low_per_decade']:+.3g} a {r['ci_high_per_decade']:+.3g}")
    if v["unit"] == "°C":
        return f"{slope:+.2f} °C", detail
    mean = s.mean()
    if mean and abs(mean) > 1e-9:
        return f"{100 * slope / mean:+.0f} %", detail
    return f"{slope:+.3g}", detail


def years_needed(r):
    """Años extra aproximados para que una tendencia lineal así sea significativa."""
    a = r["anomalies"].dropna().values
    n = len(a)
    t = np.arange(n)
    b, c = np.polyfit(t, a, 1)
    res = a - (b * t + c)
    sd = res.std(ddof=2)
    r1 = np.clip(np.corrcoef(res[:-1], res[1:])[0, 1], 0, 0.95)
    if b == 0 or not np.isfinite(sd):
        return None
    n_req = (12 * (1.96 * sd / abs(b)) ** 2 * (1 + r1) / (1 - r1)) ** (1 / 3)
    return max(0.0, (n_req - n) / 12)


def verdict_pill(r):
    a = answer_of(r)
    if a == "up":
        return '<span class="pill up">⬆️ Sube · significativo</span>'
    if a == "down":
        return '<span class="pill down">⬇️ Baja · significativo</span>'
    return '<span class="pill flat">➖ Sin tendencia clara</span>'


# ------------------------------------------------------------------------ gráficos

def rgba(hex_color, alpha):
    h = hex_color.lstrip("#")
    return f"rgba({int(h[0:2], 16)},{int(h[2:4], 16)},{int(h[4:6], 16)},{alpha})"


def style(fig, height):
    fig.update_layout(
        template="plotly_dark", height=height,
        paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(148,163,184,0.04)",
        margin=dict(l=10, r=10, t=56, b=10),
        font=dict(family="Inter, sans-serif", color="#cbd5e1", size=13),
        hoverlabel=dict(bgcolor="#0f172a", bordercolor="#334155"),
        legend=dict(orientation="h", yanchor="top", y=-0.14, xanchor="left", x=0,
                    bgcolor="rgba(0,0,0,0)", traceorder="normal"),
    )
    fig.update_xaxes(gridcolor="rgba(148,163,184,0.10)", zeroline=False)
    fig.update_yaxes(gridcolor="rgba(148,163,184,0.10)", zeroline=False)
    return fig


def trend_lines(a, r):
    n = len(a)
    t = np.arange(n)
    m = r["sen_slope_per_decade"] / 120
    lo, hi = r["ci_low_per_decade"] / 120, r["ci_high_per_decade"] / 120
    tc = (n - 1) / 2
    yc = np.nanmedian(a.values - m * t) + m * tc
    l1, l2 = yc + lo * (t - tc), yc + hi * (t - tc)
    return yc + m * (t - tc), np.minimum(l1, l2), np.maximum(l1, l2)


def fig_series(v, r=None, mode="anom", animate=True, height=400):
    r = r or v["r"]
    a = r["anomalies"]
    unit, color = v["unit"], v["color"]
    if mode == "orig":
        y = v["s"].loc[a.index]
        offset, ylab = float(y.mean()), unit
    else:
        y, offset, ylab = a, 0.0, f"anomalía ({unit})"
    roll = y.rolling(12, center=True, min_periods=6).mean()
    line, lower, upper = (z + offset for z in trend_lines(a, r))
    x = a.index
    tcol = "#fbbf24" if r["significant"] else "#94a3b8"

    fig = go.Figure()
    fig.add_scatter(x=x, y=y.values, mode="lines", name="Dato mensual",
                    line=dict(color=color, width=1), opacity=0.45,
                    hovertemplate="%{y:.2f} " + unit + "<extra>mensual</extra>")
    fig.add_scatter(x=x, y=roll.values, mode="lines", name="Promedio de 12 meses",
                    line=dict(color=color, width=3),
                    hovertemplate="%{y:.2f} " + unit + "<extra>prom. 12 meses</extra>")
    fig.add_scatter(x=x, y=lower, mode="lines", line=dict(width=0), showlegend=False,
                    hoverinfo="skip")
    fig.add_scatter(x=x, y=upper, mode="lines", line=dict(width=0), fill="tonexty",
                    fillcolor=rgba(tcol, 0.16), name="Rango probable (IC 95 %)", hoverinfo="skip")
    fig.add_scatter(x=x, y=line, mode="lines", name="Tendencia (pendiente de Sen)",
                    line=dict(color=tcol, width=3, dash="dash"), hoverinfo="skip")

    ylo = np.nanmin([np.nanmin(y.values), lower.min()])
    yhi = np.nanmax([np.nanmax(y.values), upper.max()])
    pad = (yhi - ylo) * 0.08
    style(fig, height)
    fig.update_layout(hovermode="x unified", yaxis_title=ylab,
                      xaxis=dict(range=[x.min(), x.max()], hoverformat="%b %Y"),
                      yaxis=dict(range=[ylo - pad, yhi + pad]))

    if animate:
        years = sorted(set(x.year))
        last = str(years[-1])
        # El año va en el margen superior derecho, fuera del área de datos.
        mark = dict(text=last, xref="paper", yref="paper", x=1, y=1.0, xanchor="right",
                    yanchor="bottom", showarrow=False, font=dict(size=24, color=rgba(color, 0.85),
                                                                 family="Space Grotesk, sans-serif"))
        fig.update_layout(annotations=[mark])
        frames = []
        for yr in years:
            k = x.year <= yr
            frames.append(go.Frame(
                name=str(yr), traces=[0, 1],
                data=[go.Scatter(x=x[k], y=y.values[k]), go.Scatter(x=x[k], y=roll.values[k])],
                layout=dict(annotations=[{**mark, "text": str(yr)}])))
        fig.frames = frames
        fig.update_layout(updatemenus=[dict(
            type="buttons", showactive=False, x=0, y=1.0, xanchor="left", yanchor="bottom",
            pad=dict(b=10), bgcolor="#1e293b", bordercolor="#38bdf8", borderwidth=1,
            font=dict(color="#e2e8f0", size=13),
            buttons=[dict(label="▶  Reproducir la historia", method="animate",
                          args=[None, dict(frame=dict(duration=90, redraw=True),
                                           transition=dict(duration=0), mode="immediate")])])])
    else:
        fig.update_layout(margin=dict(t=16))
    return fig


def fig_map(bbox):
    w, s, e, n = bbox
    fig = go.Figure()
    fig.add_trace(go.Scattermap(
        lon=[w, e, e, w, w], lat=[s, s, n, n, s], mode="lines", fill="toself",
        fillcolor="rgba(56,189,248,0.12)", line=dict(color="#38bdf8", width=3),
        name="Zona analizada", hoverinfo="text",
        text=f"Zona analizada: {abs(w):.1f}°O–{abs(e):.1f}°O, {abs(s):.1f}°S–{abs(n):.1f}°S"))
    for name, lat, lon, col in PLACES:
        fig.add_trace(go.Scattermap(lat=[lat], lon=[lon], mode="markers", name=name,
                                    marker=dict(size=13, color=col),
                                    hovertemplate=f"<b>{name}</b><extra></extra>"))
    fig.update_layout(
        map=dict(style="white-bg", center=dict(lat=(s + n) / 2, lon=(w + e) / 2), zoom=6.9,
                 layers=[dict(below="traces", sourcetype="raster",
                              sourceattribution="Imágenes: Esri, Maxar, Earthstar Geographics",
                              source=["https://server.arcgisonline.com/ArcGIS/rest/services/"
                                      "World_Imagery/MapServer/tile/{z}/{y}/{x}"])]),
        height=430, margin=dict(l=0, r=0, t=0, b=0), paper_bgcolor="rgba(0,0,0,0)",
        legend=dict(orientation="v", yanchor="top", y=0.98, xanchor="left", x=0.01,
                    bgcolor="rgba(7,13,26,0.80)", font=dict(color="#e2e8f0", size=12)),
    )
    return fig


def fig_gauge(p):
    val = p * 100
    col = "#4ade80" if p < ALPHA else "#f87171"
    fig = go.Figure(go.Indicator(
        mode="gauge+number", value=min(max(val, 0.1), 99.9),
        number=dict(prefix="<" if val < 0.1 else "", suffix=" %", valueformat=".1f",
                    font=dict(size=40, color=col)),
        gauge=dict(axis=dict(range=[0, 20], ticksuffix="%", tickcolor="#64748b"),
                   bar=dict(color=col, thickness=0.32), bgcolor="rgba(0,0,0,0)", borderwidth=0,
                   steps=[dict(range=[0, 5], color="rgba(74,222,128,0.22)"),
                          dict(range=[5, 20], color="rgba(248,113,113,0.12)")],
                   threshold=dict(line=dict(color="#fbbf24", width=4), value=5, thickness=0.9))))
    style(fig, 250)
    fig.update_layout(margin=dict(l=48, r=48, t=24, b=0))
    return fig


def fig_pcurve(df, y_sel, color):
    floor = 1e-6
    p = df["p"].clip(lower=floor)
    fig = go.Figure()
    fig.add_hrect(y0=floor / 2, y1=ALPHA, fillcolor="rgba(74,222,128,0.10)", line_width=0)
    fig.add_hline(y=ALPHA, line=dict(color="#fbbf24", dash="dash"),
                  annotation_text="límite 5 %", annotation_position="top left",
                  annotation_font_color="#fbbf24")
    fig.add_scatter(x=df["fin"], y=p, mode="lines+markers", name="probabilidad de azar",
                    line=dict(color=color, width=3), customdata=[chance_text(x) for x in df["p"]],
                    marker=dict(size=8, color=np.where(df["sig"], "#4ade80", "#f87171")),
                    hovertemplate="Datos hasta %{x}: %{customdata}<extra></extra>")
    sel = df[df["fin"] == y_sel]
    if len(sel):
        fig.add_scatter(x=sel["fin"], y=sel["p"].clip(lower=floor), mode="markers", showlegend=False,
                        marker=dict(size=18, color="rgba(0,0,0,0)", line=dict(color="white", width=2)),
                        hoverinfo="skip")
    ticks = [1e-6, 1e-4, 1e-3, 1e-2, 0.05, 0.2, 1]
    labels = ["≤0.0001 %", "0.01 %", "0.1 %", "1 %", "5 %", "20 %", "100 %"]
    style(fig, 320)
    fig.update_layout(showlegend=False, margin=dict(t=16),
                      xaxis=dict(title="Último año de datos usado", dtick=5),
                      yaxis=dict(type="log", title="Probabilidad de azar",
                                 range=[np.log10(max(p.min(), floor)) - 0.3, 0.08],
                                 tickvals=ticks, ticktext=labels))
    return fig


# ------------------------------------------------------------------------- estilos

def html(s):
    """Markdown trata las líneas con sangría como código: las quito antes de renderizar."""
    st.markdown(" ".join(line.strip() for line in s.splitlines() if line.strip()),
                unsafe_allow_html=True)


CSS = """
<style>
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap');
.stApp{background:
  radial-gradient(1100px 520px at 8% -8%, rgba(56,189,248,.16), transparent 60%),
  radial-gradient(900px 480px at 100% 0%, rgba(167,139,250,.13), transparent 60%),
  #070d1a;}
header[data-testid="stHeader"]{background:transparent;}
.block-container{max-width:1180px;padding-top:3.6rem;padding-bottom:4rem;}
[data-testid="stToastContainer"]{top:auto!important;bottom:1.2rem!important;}
[data-testid="stButtonGroup"] [role="radiogroup"]{flex-wrap:wrap;row-gap:6px;}
h1,h2,h3{font-family:'Space Grotesk',sans-serif!important;letter-spacing:-.01em;}
.hud{display:flex;flex-wrap:wrap;gap:14px 20px;align-items:center;justify-content:space-between;
  padding:16px 20px;border:1px solid rgba(56,189,248,.25);border-radius:18px;
  background:linear-gradient(135deg,rgba(17,26,46,.92),rgba(12,20,38,.75));
  box-shadow:0 10px 40px rgba(2,6,23,.45);margin-bottom:14px;}
.brand{display:flex;gap:14px;align-items:center;min-width:0;}
.logo{font-size:34px;line-height:1;filter:drop-shadow(0 0 12px rgba(56,189,248,.55));}
.brand .t{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.35rem;color:#f1f5f9;}
.brand .s{font-size:.86rem;color:#94a3b8;}
.chips{display:flex;flex-wrap:wrap;gap:8px;}
.chip{font-family:'Space Grotesk',sans-serif;padding:7px 13px;border-radius:999px;font-size:.92rem;
  background:rgba(56,189,248,.10);border:1px solid rgba(56,189,248,.30);color:#e2e8f0;white-space:nowrap;}
.chip b{color:#7dd3fc;}
.bar{height:8px;border-radius:99px;background:rgba(148,163,184,.15);overflow:hidden;margin:2px 0 6px;}
.bar>div{height:100%;border-radius:99px;background:linear-gradient(90deg,#38bdf8,#a78bfa,#f472b6);
  transition:width .6s ease;}
.card{border:1px solid rgba(148,163,184,.18);border-radius:18px;padding:20px 22px;
  background:linear-gradient(160deg,rgba(17,26,46,.95),rgba(10,17,32,.85));
  box-shadow:0 8px 30px rgba(2,6,23,.35);transition:transform .25s ease, box-shadow .25s ease, border-color .25s;}
.card:hover{transform:translateY(-3px);border-color:rgba(56,189,248,.45);box-shadow:0 14px 40px rgba(56,189,248,.12);}
.card h3{margin:0 0 .4rem 0;font-size:1.3rem;color:#f8fafc;}
.card p{color:#cbd5e1;margin:.35rem 0;line-height:1.55;}
.eyebrow{font-family:'Space Grotesk',sans-serif;text-transform:uppercase;letter-spacing:.14em;
  font-size:.74rem;color:#7dd3fc;margin-bottom:6px;}
.hero h1{font-size:2.1rem;line-height:1.15;margin:.1rem 0 .6rem 0;color:#f8fafc;}
.clue-head{display:flex;gap:12px;align-items:center;margin-bottom:6px;}
.clue-icon{font-size:30px;width:52px;height:52px;display:flex;align-items:center;justify-content:center;
  border-radius:14px;background:rgba(148,163,184,.10);flex:0 0 52px;}
.clue-title{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.12rem;color:#f1f5f9;}
.clue-src{font-size:.8rem;color:#94a3b8;}
.locked{border:1px dashed rgba(148,163,184,.35);border-radius:14px;padding:12px 14px;margin:8px 0 4px;
  background:repeating-linear-gradient(135deg,rgba(148,163,184,.05) 0 10px,transparent 10px 20px);
  color:#cbd5e1;animation:glow 2.6s ease-in-out infinite;}
@keyframes glow{0%,100%{box-shadow:0 0 0 rgba(56,189,248,0);}50%{box-shadow:0 0 18px rgba(56,189,248,.18);}}
.reveal{animation:flipin .7s cubic-bezier(.2,.8,.2,1) both;transform-origin:top;}
@keyframes flipin{from{opacity:0;transform:perspective(700px) rotateX(-55deg) translateY(-8px);}
  to{opacity:1;transform:none;}}
.big{font-family:'Space Grotesk',sans-serif;font-size:2.3rem;font-weight:700;line-height:1.1;margin:8px 0 0;}
.big small{font-size:.95rem;color:#94a3b8;font-weight:500;margin-left:6px;}
.detail{font-size:.83rem;color:#94a3b8;margin:4px 0 8px;}
.pill{display:inline-block;padding:5px 12px;border-radius:999px;font-weight:600;font-size:.86rem;}
.pill.up{background:rgba(251,146,60,.16);color:#fdba74;border:1px solid rgba(251,146,60,.45);}
.pill.down{background:rgba(56,189,248,.14);color:#7dd3fc;border:1px solid rgba(56,189,248,.45);}
.pill.flat{background:rgba(148,163,184,.14);color:#cbd5e1;border:1px solid rgba(148,163,184,.4);}
.result{margin-top:10px;padding:10px 12px;border-radius:12px;font-size:.92rem;}
.result.ok{background:rgba(74,222,128,.10);border:1px solid rgba(74,222,128,.35);color:#bbf7d0;}
.result.ko{background:rgba(248,113,113,.08);border:1px solid rgba(248,113,113,.3);color:#fecaca;}
.chain{display:flex;flex-wrap:wrap;align-items:stretch;gap:10px;margin:14px 0 4px;}
.node{flex:1 1 150px;min-width:140px;text-align:center;padding:14px 10px;border-radius:16px;
  background:rgba(148,163,184,.08);border:1px solid rgba(148,163,184,.22);
  animation:flipin .6s cubic-bezier(.2,.8,.2,1) both;}
.node .i{font-size:30px;}
.node .n{font-family:'Space Grotesk',sans-serif;font-weight:700;color:#f1f5f9;margin-top:4px;}
.node .v{font-size:1.25rem;font-weight:700;margin-top:2px;}
.node .v.up{color:#fdba74;} .node .v.down{color:#7dd3fc;} .node .v.flat{color:#94a3b8;}
.badges{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;}
.badge{padding:9px 14px;border-radius:14px;background:linear-gradient(135deg,rgba(251,191,36,.18),rgba(244,114,182,.14));
  border:1px solid rgba(251,191,36,.45);color:#fde68a;font-weight:600;font-size:.92rem;
  animation:pop .5s cubic-bezier(.2,1.6,.4,1) both;}
.badge.off{background:rgba(148,163,184,.06);border:1px dashed rgba(148,163,184,.35);color:#64748b;animation:none;}
@keyframes pop{from{transform:scale(.6);opacity:0;}to{transform:scale(1);opacity:1;}}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin:6px 0 4px;}
.step{padding:14px 16px;border-radius:14px;background:rgba(148,163,184,.07);border:1px solid rgba(148,163,184,.18);}
.step b{font-family:'Space Grotesk',sans-serif;color:#7dd3fc;}
.step p{margin:.3rem 0 0;color:#cbd5e1;font-size:.92rem;}
.foot{margin-top:2.5rem;padding-top:1rem;border-top:1px solid rgba(148,163,184,.15);color:#64748b;font-size:.82rem;}
@media (max-width:640px){
  .hero h1{font-size:1.6rem;} .big{font-size:1.9rem;} .brand .t{font-size:1.1rem;}
  .card{padding:16px;} .block-container{padding-top:1.4rem;}
}
</style>
"""


# --------------------------------------------------------------------- estado

ss = st.session_state
for k, v in dict(score=0, revealed=[], guesses={}, badges=[], toasts=[], quiz=None, snowed=False,
                 last_nav=STEPS[0]).items():
    ss.setdefault(k, v)
if ss.get("nav") is None:  # el control segmentado permite "deseleccionar"
    ss["nav"] = ss["last_nav"]

BADGES = {
    "caso": "🕵️ Caso aceptado",
    "ojo": "🎯 Ojo de águila",
    "stats": "🧪 Mente estadística",
    "fin": "❄️ Caso resuelto",
}


def award(badge=None, points=0, msg=None):
    if badge and badge not in ss.badges:
        ss.badges.append(badge)
        ss.toasts.append(("🏅", f"Insignia desbloqueada: {BADGES[badge]}"))
    if points:
        ss.score += points
    if msg:
        ss.toasts.append(msg)


def go_to(step):
    ss["nav"] = step


def accept_case():
    award("caso", msg=("🕵️", "¡Caso aceptado! Ahora reúne las pistas."))
    ss["nav"] = STEPS[1]


def reveal(key, answer, total, all_answers):
    # El estado de un widget se borra cuando deja de mostrarse: guardo la predicción aparte.
    guess = ss.get(f"pred_{key}")
    if guess is None or key in ss.revealed:
        return
    ss.guesses[key] = guess
    ss.revealed.append(key)
    if guess == answer:
        award(points=100, msg=("🎯", "¡Predicción correcta! +100 puntos"))
    else:
        ss.toasts.append(("🔎", "Pista revelada. Los datos dijeron otra cosa: ¡a investigar!"))
    if len(ss.revealed) == total:
        if all(ss.guesses.get(k) == a for k, a in all_answers.items()):
            award("ojo", points=100, msg=("🎯", "¡Todas las predicciones correctas! +100 extra"))
        ss.toasts.append(("⚖️", "¡Tienes todas las pistas! El veredicto está desbloqueado."))


def answer_quiz():
    if ss.quiz is not None:
        return
    ss.quiz = ss.get("quiz_choice")
    if ss.quiz == "no":
        award("stats", points=50, msg=("🧪", "¡Correcto! +50 puntos"))
    else:
        ss.toasts.append(("🧪", "Casi: con 30 % de probabilidad de azar no podemos descartarlo."))


def reset_game():
    for k in list(ss.keys()):
        del ss[k]


# ------------------------------------------------------------------------ UI

html(CSS)

stamp = tuple(sorted((f.name, f.stat().st_mtime) for f in DATA_DIR.glob("*.csv")))
case = load_case(stamp)
answers = {v["key"]: answer_of(v["r"]) for v in case}
n_clues = len(case)
max_score = 100 * n_clues + 100 + 50

celebrate = False
if ss.get("nav") == STEPS[3] and n_clues and len(ss.revealed) == n_clues and not ss.snowed:
    ss.snowed = celebrate = True
    award("fin", msg=("❄️", "¡Caso resuelto!"))

for icon, msg in ss.toasts:
    st.toast(msg, icon=icon)
ss.toasts = []

progress = len(ss.revealed) / n_clues if n_clues else 0
html(f"""
<div class="hud">
  <div class="brand"><span class="logo">🕵️</span>
    <div><div class="t">Detective del Clima Andino</div>
    <div class="s">Datos abiertos de la NASA · Cuenca alta del río Santa, Áncash, Perú</div></div>
  </div>
  <div class="chips">
    <span class="chip">⭐ <b>{ss.score}</b> pts</span>
    <span class="chip">🔍 <b>{len(ss.revealed)}/{n_clues}</b> pistas</span>
    <span class="chip">🏅 <b>{len(ss.badges)}/{len(BADGES)}</b> insignias</span>
  </div>
</div>
<div class="bar"><div style="width:{progress * 100:.0f}%"></div></div>
""")

if not case:
    st.error("No encontré CSV de Giovanni válidos en la carpeta data/. "
             "Descarga las series (Time Series, Area-Averaged → CSV) y colócalas ahí.")
    st.stop()

nav = st.segmented_control("Navegación", STEPS, key="nav", label_visibility="collapsed",
                           width="stretch")
ss.last_nav = nav or ss.last_nav
nav = ss.last_nav
st.write("")

bbox = next((v["bbox"] for v in case if v["bbox"]), [-78, -10.2, -77, -8.1])
first_year = min(v["s"].index.year.min() for v in case)


# ---------------------------------------------------------------- 1 · El caso
if nav == STEPS[0]:
    c1, c2 = st.columns([1.05, 1], gap="large")
    with c1:
        html(f"""
        <div class="card hero">
          <div class="eyebrow">Expediente #001 · Cordillera Blanca</div>
          <h1>¿Se está quedando sin agua la cuenca del Santa?</h1>
          <p>La Cordillera Blanca tiene la mayor concentración de glaciares tropicales del mundo.
          De su deshielo y de sus lluvias depende el río Santa: agua para Huaraz,
          riego para los valles y la costa (Chavimochic y Chinecas) y energía de la
          central hidroeléctrica Cañón del Pato.</p>
          <p>La gente nota que <b>“hace más calor”</b> y que <b>“el río ya no es el mismo”</b>.
          Pero, ¿es un cambio real o solo unos años malos? Tu misión: investigarlo con
          <b>{n_clues} pistas</b> de satélites y modelos de la NASA desde {first_year}.</p>
        </div>
        """)
    with c2:
        st.plotly_chart(fig_map(bbox), width="stretch", config={"displayModeBar": False,
                                                                  "scrollZoom": True})
    st.write("")
    html("""
    <div class="steps">
      <div class="step"><b>1 · Predice</b><p>Antes de ver cada pista, apuesta: ¿sube, baja o no cambia?</p></div>
      <div class="step"><b>2 · Revela</b><p>Los datos de la NASA responden. Aciertos = puntos.</p></div>
      <div class="step"><b>3 · Experimenta</b><p>En el laboratorio descubre cuántos años hacen falta para estar seguros.</p></div>
      <div class="step"><b>4 · Resuelve</b><p>Une las pistas y emite el veredicto del caso.</p></div>
    </div>
    """)
    st.write("")
    _, mid, _ = st.columns([1, 1.2, 1])
    with mid:
        if "caso" in ss.badges:
            st.button("Ir a las pistas →", on_click=go_to, args=(STEPS[1],), type="primary",
                      width="stretch")
        else:
            st.button("🕵️ Aceptar el caso", on_click=accept_case, type="primary", width="stretch")


# --------------------------------------------------------------- 2 · Las pistas
elif nav == STEPS[1]:
    st.markdown("### 🔍 Reúne las pistas")
    st.caption("Para cada pista: haz tu predicción y luego revélala. "
               "“Significativo” quiere decir que es muy poco probable que el cambio sea casualidad.")

    for row in range(0, n_clues, 2):
        cols = st.columns(2, gap="medium")
        for col, v in zip(cols, case[row:row + 2]):
            key, r = v["key"], v["r"]
            start, end = v["s"].index.min(), v["s"].index.max()
            with col, st.container(border=True):
                html(f"""
                <div class="clue-head"><div class="clue-icon">{v['icon']}</div>
                  <div><div class="clue-title">Pista: {v['short']}</div>
                  <div class="clue-src">{v['label']} · {start:%Y}–{end:%Y}</div></div>
                </div>
                <p style="color:#cbd5e1;margin:.2rem 0 .3rem">{v['why']}</p>
                """)
                if key not in ss.revealed:
                    html(f"""<div class="locked">🔒 <b>Pista sellada.</b> Desde {start:%Y},
                         ¿qué crees que pasó con {v['q']}?</div>""")
                    st.segmented_control("Tu predicción", list(CHOICES), key=f"pred_{key}",
                                         format_func=CHOICES.get, label_visibility="collapsed",
                                         width="stretch")
                    st.button("✨ Revelar pista", key=f"btn_{key}", type="primary", width="stretch",
                              disabled=ss.get(f"pred_{key}") is None,
                              on_click=reveal, args=(key, answers[key], n_clues, answers))
                else:
                    big, detail = headline_change(v)
                    guess = ss.guesses.get(key, "flat")
                    ok = guess == answers[key]
                    extra = ""
                    if not r["significant"]:
                        yn = years_needed(r)
                        if yn is not None and yn < 100:
                            extra = (f"<p class='detail'>⏳ Si el ritmo actual sigue, harían falta "
                                     f"≈ {yn:.0f} años más de datos para poder confirmarlo.</p>")
                        elif yn is not None:
                            extra = ("<p class='detail'>⏳ El cambio es tan pequeño que ni con "
                                     "100 años más se podría distinguir del azar.</p>")
                    res = (f"<div class='result ok'>🎯 Tu predicción: {CHOICES[guess]} · ¡acertaste! +100</div>"
                           if ok else
                           f"<div class='result ko'>🔎 Tu predicción: {CHOICES[guess]} · los datos dicen otra cosa</div>")
                    html(f"""
                    <div class="reveal">
                      {verdict_pill(r)}
                      <div class="big">{big}<small>por década</small></div>
                      <div class="detail">{detail}</div>
                      <p style="color:#cbd5e1;margin:.2rem 0">Probabilidad de que sea pura casualidad:
                         <b>{chance_text(r['p_value'])}</b></p>
                      {extra}{res}
                    </div>
                    """)

    revealed = [v for v in case if v["key"] in ss.revealed]
    if revealed:
        st.write("")
        st.markdown("### 📈 Examina la evidencia")
        c1, c2 = st.columns([1.4, 1])
        with c1:
            pick = st.segmented_control("Pista", [v["key"] for v in revealed], key="ev_pick",
                                        format_func=lambda k: f"{META[k]['icon']} {META[k]['short']}",
                                        default=revealed[-1]["key"], label_visibility="collapsed")
        with c2:
            mode = st.segmented_control("Vista", ["anom", "orig"], key="ev_mode", default="anom",
                                        format_func={"anom": "Sin estacionalidad",
                                                     "orig": "Datos originales"}.get,
                                        label_visibility="collapsed")
        v = next((x for x in revealed if x["key"] == pick), revealed[-1])
        with st.container(border=True):
            st.plotly_chart(fig_series(v, mode=mode or "anom"), width="stretch",
                            config={"displayModeBar": False}, key=f"chart_{v['key']}_{mode}")
            st.caption("“Sin estacionalidad” resta el promedio de cada mes (los eneros con los eneros, etc.) "
                       "para que el ciclo de lluvias y estaciones no esconda la tendencia de fondo. "
                       "La franja muestra el rango probable de la pendiente (IC 95 %).")

    if len(ss.revealed) == n_clues:
        st.write("")
        _, mid, _ = st.columns([1, 1.2, 1])
        with mid:
            st.button("⚖️ Ir al veredicto →", on_click=go_to, args=(STEPS[3],), type="primary",
                      width="stretch")


# ------------------------------------------------------------- 3 · Laboratorio
elif nav == STEPS[2]:
    st.markdown("### 🧪 Laboratorio de significancia")
    st.caption("Una tendencia solo es confiable si hay suficientes años de datos. "
               "Mueve el periodo y mira cómo cambia la probabilidad de que el cambio sea casualidad.")

    key = st.segmented_control("Variable", [v["key"] for v in case], key="lab_pick",
                               default=case[0]["key"],
                               format_func=lambda k: f"{META[k]['icon']} {META[k]['short']}",
                               label_visibility="collapsed")
    v = next((x for x in case if x["key"] == key), case[0])
    y_min, y_max = int(v["s"].index.year.min()), int(v["s"].index.year.max())
    y0, y1 = st.slider("Periodo analizado", y_min, y_max, (y_min, y_max),
                       key=f"lab_range_{v['key']}")

    if y1 - y0 + 1 < 10:
        st.warning("Elige al menos 10 años: con menos datos la prueba no es confiable.")
    else:
        sub, r = subset_trend(v["s"], y0, y1)
        c1, c2 = st.columns([1, 1.5], gap="large")
        with c1, st.container(border=True):
            html(f"""<div class="eyebrow">Probabilidad de que sea casualidad</div>""")
            st.plotly_chart(fig_gauge(r["p_value"]), width="stretch",
                            config={"displayModeBar": False})
            big, detail = headline_change(v, r, sub)
            sig = r["significant"]
            msg = ("✅ <b>Significativo</b>: menos de 5 % de probabilidad de que sea azar."
                   if sig else "⚠️ <b>No significativo</b>: no podemos descartar que sea azar.")
            html(f"""
            <div style="text-align:center">{verdict_pill(r)}
              <div class="big">{big}<small>por década</small></div>
              <p class="detail">{y0}–{y1} · {len(sub)} meses</p>
              <p style="color:#cbd5e1;margin:.2rem 0">{msg}</p>
            </div>""")
        with c2, st.container(border=True):
            st.plotly_chart(fig_series(v, r=r, mode="anom", animate=False, height=430),
                            width="stretch", config={"displayModeBar": False},
                            key=f"lab_chart_{v['key']}_{y0}_{y1}")

        st.markdown("#### ⏳ ¿Cuántos años de datos hacen falta?")
        curve = p_curve(v["s"], y0)
        if len(curve):
            sig_from = None
            for i in range(len(curve)):
                if curve["sig"].iloc[i:].all():
                    sig_from = int(curve["fin"].iloc[i])
                    break
            with st.container(border=True):
                st.plotly_chart(fig_pcurve(curve, y1, v["color"]), width="stretch",
                                config={"displayModeBar": False}, key=f"pc_{v['key']}_{y0}_{y1}")
                if sig_from:
                    st.markdown(f"Empezando en **{y0}**, la tendencia de **{v['short'].lower()}** "
                                f"es significativa a partir de los datos hasta **{sig_from}** "
                                f"({sig_from - y0 + 1} años) y ya no deja de serlo.")
                else:
                    yn = years_needed(series_trend(v["s"][v["s"].index.year >= y0], ALPHA))
                    txt = (f"≈ **{yn:.0f} años más**" if yn is not None and yn < 100
                           else "**más de 100 años**")
                    st.markdown(f"Empezando en **{y0}**, la tendencia de **{v['short'].lower()}** "
                                f"todavía no es significativa. Si el ritmo actual se mantiene, "
                                f"harían falta {txt} de datos para confirmarla.")

    st.write("")
    with st.container(border=True):
        st.markdown("#### 🧠 Reto rápido (+50 pts)")
        st.radio("Una tendencia tiene **30 %** de probabilidad de ser casualidad (p = 0.30). ¿Es significativa?",
                 ["si", "no"], key="quiz_choice", horizontal=True, index=None,
                 format_func={"si": "Sí, es significativa", "no": "No, no es significativa"}.get,
                 disabled=ss.quiz is not None)
        if ss.quiz is None:
            st.button("Responder", on_click=answer_quiz, disabled=ss.get("quiz_choice") is None)
        elif ss.quiz == "no":
            st.success("¡Correcto! Usamos el límite de 5 %: con 30 % el cambio podría ser casualidad. "
                       "No significa que no exista, sino que aún no hay pruebas suficientes.")
        else:
            st.info("La respuesta era **No**: con 30 % de probabilidad de azar no podemos descartar que "
                    "sea casualidad. El límite habitual es 5 %.")


# ------------------------------------------------------------- 4 · Veredicto
else:
    if len(ss.revealed) < n_clues:
        faltan = n_clues - len(ss.revealed)
        with st.container(border=True):
            html(f"""
            <div style="text-align:center;padding:26px 10px">
              <div style="font-size:54px">🔒</div>
              <h3 style="margin:.4rem 0">Veredicto sellado</h3>
              <p style="color:#94a3b8">Te falta{'n' if faltan > 1 else ''} <b>{faltan}</b>
              pista{'s' if faltan > 1 else ''} para resolver el caso.</p>
            </div>""")
            _, mid, _ = st.columns([1, 1.2, 1])
            with mid:
                st.button("🔍 Volver a las pistas", on_click=go_to, args=(STEPS[1],),
                          type="primary", width="stretch")
    else:
        if celebrate:
            st.snow()

        by = {v["key"]: v for v in case}
        warm = "T2M" in by and answers["T2M"] == "up"
        drier = [k for k in ("IMERGM", "SWE_inst", "Qsb_acc", "Qs_acc") if answers.get(k) == "down"]
        if warm and drier:
            head = "Las pistas apuntan a una cuenca más cálida y con menos agua"
        elif warm:
            head = "La cuenca se calienta, pero el agua aún no muestra un cambio claro"
        else:
            head = "El caso sigue abierto: las pistas no muestran un patrón claro"

        nodes = ""
        for v in case:
            a = answers[v["key"]]
            big, _ = headline_change(v)
            arrow = {"up": "⬆️", "down": "⬇️", "flat": "➖"}[a]
            note = "significativo" if a != "flat" else "sin tendencia clara"
            nodes += (f"<div class='node'><div class='i'>{v['icon']}</div><div class='n'>{v['short']}</div>"
                      f"<div class='v {a}'>{arrow} {big}</div>"
                      f"<div class='detail' style='margin:2px 0 0'>por década · {note}</div></div>")

        pct = ss.score / max_score
        rank = ("🧠 Sherlock del clima" if pct >= 0.8 else
                "🕵️ Detective experto" if pct >= 0.5 else "🔎 Detective en entrenamiento")
        badge_html = "".join(f"<span class='badge{'' if k in ss.badges else ' off'}'>{t}</span>"
                             for k, t in BADGES.items())

        html(f"""
        <div class="card">
          <div class="eyebrow">Veredicto del expediente #001</div>
          <h1 style="font-family:'Space Grotesk';font-size:1.9rem;margin:.1rem 0 .3rem;color:#f8fafc">{head}</h1>
          <div class="chain">{nodes}</div>
        </div>""")
        st.write("")

        c1, c2 = st.columns([1, 1.25], gap="large")
        with c1:
            html(f"""
            <div class="card">
              <div class="eyebrow">Tu resultado</div>
              <div class="big">{ss.score}<small>de {max_score} pts</small></div>
              <p style="font-size:1.1rem;margin:.5rem 0 .2rem"><b>{rank}</b></p>
              <div class="badges">{badge_html}</div>
            </div>""")
        with c2:
            parts = []
            if warm:
                parts.append(f"🌡️ La temperatura sube <b>{headline_change(by['T2M'])[0]}</b> por década: "
                             "más calor significa más derretimiento de glaciares y más evaporación.")
            for k in drier:
                parts.append(f"{by[k]['icon']} {by[k]['short']}: <b>{headline_change(by[k])[0]}</b> por década.")
            flat = [by[k]["short"].lower() for k in by if answers[k] == "flat"]
            if flat:
                parts.append("Sin tendencia clara todavía: " + ", ".join(flat) + ".")
            html(f"""
            <div class="card">
              <div class="eyebrow">¿Qué significa para la gente?</div>
              <p>{'<br>'.join(parts)}</p>
              <p>Si el río depende cada vez más del deshielo y recibe menos agua subterránea,
              la época seca es la más vulnerable: menos agua para riego, agua potable y energía.</p>
              <p><b>¿A quién le sirve?</b> Municipalidades, juntas de usuarios de riego,
              la Autoridad Nacional del Agua y docentes que quieren enseñar con datos de su propia región.</p>
            </div>""")

        st.write("")
        e1, e2 = st.columns(2, gap="medium")
        with e1:
            with st.expander("🔬 ¿Cómo lo calculamos?"):
                st.markdown(
                    "1. **Series mensuales** promediadas sobre la zona, descargadas de NASA Giovanni.\n"
                    "2. **Quitamos la estacionalidad**: a cada mes le restamos su promedio histórico.\n"
                    "3. **Prueba de Mann-Kendall** con corrección de Hamed-Rao: detecta si hay una "
                    "tendencia sostenida y corrige que meses seguidos se parecen entre sí "
                    "(sin esa corrección la prueba exagera la significancia).\n"
                    "4. **Pendiente de Sen** con su intervalo de confianza del 95 %: cuánto cambia "
                    "por década, robusta a valores extremos.\n"
                    f"5. **Significativo** = probabilidad de azar menor a {ALPHA:.0%}.")
        with e2:
            with st.expander("⚠️ Limitaciones (lo que un buen detective admite)"):
                lim = [
                    "MERRA-2 y GLDAS son **modelos y reanálisis**, no mediciones directas. "
                    "GLDAS no simula los glaciares, así que el deshielo glaciar no está completo.",
                    "La resolución es gruesa (≈ 25–60 km): una celda mezcla nevados, valles y quebradas.",
                    "GPM IMERG combina satélites cuya constelación cambió con los años; eso puede "
                    "introducir saltos artificiales en tendencias largas.",
                    "Fenómenos como El Niño (2017, 2023–24) pesan mucho en series cortas.",
                ]
                for v in case:
                    if v["key"] == "IMERGM" and v["s"].index.min().year > 2001:
                        lim.append(f"La lluvia solo cubre desde {v['s'].index.min():%Y}; "
                                   "IMERG tiene datos desde junio de 2000 y conviene usarlos todos.")
                st.markdown("\n".join(f"- {x}" for x in lim))

        st.write("")
        st.markdown("#### 📦 Llévate la evidencia")
        summary = pd.DataFrame([{
            "variable": v["label"], "unidad": v["unit"],
            "inicio": f"{v['s'].index.min():%Y-%m}", "fin": f"{v['s'].index.max():%Y-%m}",
            "tendencia": {"up": "sube", "down": "baja", "flat": "sin tendencia clara"}[answers[v["key"]]],
            "p_valor": round(v["r"]["p_value"], 5),
            "sen_por_decada": round(v["r"]["sen_slope_per_decade"], 5),
            "ic95_bajo": round(v["r"]["ci_low_per_decade"], 5),
            "ic95_alto": round(v["r"]["ci_high_per_decade"], 5),
        } for v in case])
        series = pd.DataFrame({v["label"]: v["s"] for v in case})
        d1, d2 = st.columns(2)
        d1.download_button("⬇️ Resumen de tendencias (CSV)", summary.to_csv(index=False).encode("utf-8"),
                           "resumen_tendencias.csv", "text/csv", width="stretch")
        d2.download_button("⬇️ Series mensuales (CSV)", series.to_csv().encode("utf-8"),
                           "series_mensuales.csv", "text/csv", width="stretch")
        links = " · ".join(f"[{v['icon']} {v['short']}]({v['url']})" for v in case if v["url"])
        if links:
            st.markdown(f"**Reprodúcelo tú mismo en NASA Giovanni:** {links}")

    # ---- Abre tu propio caso (funciona para cualquier región del mundo)
    st.write("")
    st.markdown("### 🌎 Abre tu propio caso")
    st.caption("En NASA Giovanni elige una variable mensual, dibuja tu zona, usa "
               "“Time Series, Area-Averaged” y descarga el CSV. Súbelo aquí y obtén el mismo análisis.")
    files = st.file_uploader("CSV de Giovanni", type="csv", accept_multiple_files=True,
                             label_visibility="collapsed")
    for f in files or []:
        try:
            v = analyze_upload(f.getvalue(), f.name)
        except Exception as e:
            st.error(f"{f.name}: {e}")
            continue
        with st.container(border=True):
            big, detail = headline_change(v)
            html(f"""
            <div class="clue-head"><div class="clue-icon">{v['icon']}</div>
              <div><div class="clue-title">{v['label']}</div>
              <div class="clue-src">{f.name}</div></div></div>
            {verdict_pill(v['r'])}
            <div class="big">{big}<small>por década</small></div>
            <div class="detail">{detail} · probabilidad de azar: {chance_text(v['r']['p_value'])}</div>
            """)
            st.plotly_chart(fig_series(v, animate=False, height=320), width="stretch",
                            config={"displayModeBar": False}, key=f"up_{f.name}")


html("""
<div class="foot">Datos: NASA GES DISC Giovanni — MERRA-2 (M2TMNXSLV), GPM IMERG (GPM_3IMERGM),
GLDAS Noah 2.1 (GLDAS_NOAH025_M). Análisis: Mann-Kendall (Hamed-Rao) y pendiente de Sen.
Prototipo para NASA Space Apps Challenge 2026 · “Be an Earth System Trend Detective”.</div>
""")
_, rc = st.columns([5, 1])
rc.button("🔄 Reiniciar juego", on_click=reset_game, width="stretch")
