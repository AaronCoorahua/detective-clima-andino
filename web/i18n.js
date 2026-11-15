// Traducciones ES / EN compartidas por el juego (index.html) y el explorador (datos.html).
// Para añadir un texto: agrégalo en STR.es y STR.en con la misma clave y úsalo con t("clave").
const KEY = "dca-lang";
const ok = (l) => l === "es" || l === "en";
let lang = null;
try { const q = new URLSearchParams(location.search).get("lang"); if (ok(q)) { lang = q; localStorage.setItem(KEY, q); } } catch {}
try { if (!lang) { const s = localStorage.getItem(KEY); if (ok(s)) lang = s; } } catch {}
if (!lang) lang = (navigator.language || "es").toLowerCase().startsWith("en") ? "en" : "es";
document.documentElement.lang = lang;

const listeners = [];
export const getLang = () => lang;
export const locale = () => (lang === "en" ? "en-US" : "es-PE");
export const onLang = (f) => listeners.push(f);
export function setLang(l) {
  if (!ok(l) || l === lang) return;
  lang = l;
  try { localStorage.setItem(KEY, l); } catch {}
  document.documentElement.lang = l;
  applyStatic();
  listeners.forEach((f) => f(l));
}
export const toggleLang = () => setLang(lang === "es" ? "en" : "es");

// ---------- textos de las variables (data.js está en español; aquí va la versión en inglés) ----------
const VAR_EN = {
  temp: { name: "Temperature", station: "Glacier Station", noun: "temperature", more: "warmer", less: "cooler",
    source: "Air temperature at 2 m (MERRA-2)" },
  rain: { name: "Rain", station: "Cloud Station", noun: "rainfall", more: "more rain", less: "less rain",
    source: "Precipitation (GPM IMERG monthly)" },
  snow: { name: "Snow", station: "Snow Station", noun: "snow cover at the glacier edge in the dry season", more: "more snow", less: "less snow",
    source: "MODIS Terra MOD10A2 v6.1 snow cover (AppEEARS), point CB5 (-9.90, -77.19) at the glacier edge",
    note: "This is a single 500 m point at the glacier edge. The other 5 points we measured are covered in snow almost all year, so they show no change. With monthly data the trend is not significant (p=0.07).",
    url_label: "Reproduce in NASA AppEEARS",
    foot: "Source: MODIS Terra MOD10A2 v6.1 (8-day maximum snow extent), downloaded from NASA AppEEARS. Only cloud-free composites are counted. Trend: Mann-Kendall with Hamed-Rao correction and Sen's slope on the yearly dry-season (May–September) snow percentage." },
  ground: { name: "Groundwater", station: "The Spring", noun: "the groundwater that reaches the river", more: "more groundwater", less: "less groundwater",
    source: "Subsurface runoff (GLDAS)" },
  runoff: { name: "Storm water", station: "The Bridge", noun: "the water that runs off after rain", more: "more storm water", less: "less storm water",
    source: "Surface runoff (GLDAS)" },
  elnino: { name: "El Niño", station: "El Niño Station" },
};
export function vt(v, field) {
  if (lang === "en" && VAR_EN[v.id] && VAR_EN[v.id][field] != null) return VAR_EN[v.id][field];
  return v[field];
}
const UNIT_EN = { "mm al año": "mm per year", "mm en el mes": "mm in the month", "% con nieve": "% snow cover", "% con nieve (may-sep)": "% snow cover (May–Sep)" };
export const unitT = (u) => (lang === "en" && UNIT_EN[u]) || u;

// ---------- textos de la interfaz ----------
export const STR = {
  es: {
    doc_title: "Detective del Clima Andino",
    brand: "Detective del Clima Andino",
    title_h1: "Detective del<br>Clima Andino",
    title_p: "Recorre el valle del río Santa y descubre, con datos de la NASA, qué le está pasando a su agua.",
    start: "Empezar la investigación",
    edu_btn: "Soy docente o educador: solo quiero ver los datos",
    loading: (p) => `Preparando el valle… ${p.pct}%`,
    data_btn: "Explorar los datos", sci_btn: "Cómo lo sabemos", snd_btn: "Sonido",
    lang_code: "EN", lang_title: "Switch to English",
    inti_who: "Inti · guardián del río", inti_role: "guardián del río",
    hint_walk: "caminar", hint_drag: "arrastra", hint_look: "mirar", hint_act: "investigar",
    prompt_inv: "Investigar", prompt_again: "Ver otra vez", prompt_inti: "Hablar con Inti",
    next_go: (p) => `Ir a la pista ${p.n}`, next_back: "Volver con Inti",
    tag_todo: (p) => `Pista ${p.n} · por investigar`, tag_done: (p) => `Pista ${p.n} · resuelta`,
    intro: (p) => [
      "¡Hola, detective! Soy Inti, guardián del río Santa.",
      "Detrás de mí está la Cordillera Blanca. Sus glaciares dan agua a todo este valle.",
      "La gente dice que el río ya no es el mismo. ¿Será cierto o solo fueron años malos?",
      `La NASA mide este valle desde el espacio. Dejó ${p.n} pistas a lo largo del río.`,
      "En cada estación, primero apuesta qué pasó. Luego mira lo que dicen los datos.",
    ],
    talk_first: "Sigue el río río abajo. Las luces de colores marcan cada estación.",
    talk_left: (p) => `¡Vas bien! Te falta${p.n > 1 ? "n" : ""} ${p.n} pista${p.n > 1 ? "s" : ""}. Busca la próxima luz.`,
    all_clues: "¡Lo lograste, detective! Ya tienes todas las pistas.",
    fly_over: "Vamos a mirar el valle desde arriba para cerrar el caso.",
    close: "Cerrar",
    qu_pending: "Nombre en quechua pendiente de confirmar con hablantes",
    qu_note: "* Nombres en quechua por confirmar con hablantes.",
    clue_kicker: (p) => `Pista ${p.i} de ${p.n} · ${p.station}`,
    ask_q: (p) => `Desde ${p.start}, ¿qué crees que pasó con <b>${p.noun}</b>?`,
    opt_up: "Subió", opt_down: "Bajó", opt_flat: "Igual",
    flat_big: "Sin cambio claro", flat_sub: "Aún no hay pruebas de que haya cambiado",
    than_in: (p) => `${p.what} que en ${p.start}`,
    years_more: (p) => `Para saberlo harían falta unos <b>${p.n} años</b> más de datos.`,
    certainty: "Certeza", cert_labels: ["", "muy baja", "baja", "alta", "muy alta", "casi total"],
    stamp_none: "SIN PRUEBAS", stamp_ok: "CONFIRMADO", evidence: { indicio: "INDICIO" },
    v_ok: "¡Acertaste! +100", v_ko: "Los datos dicen otra cosa", v_all: "· ¡Todas correctas! +100",
    explore_data: "Explorar estos datos", keep: "Seguir explorando", close_case: "Cerrar el caso",
    // El Niño
    nino_q: (p) => `En <b>${p.peak}</b> llovió <b>${p.mm} mm</b>: el año más lluvioso de la serie (${p.pct} % sobre el promedio), y coincidió con el Niño costero. ¿Eso quiere decir que en la cuenca ahora llueve más?`,
    nino_opt_up: "Sí, ahora llueve más", nino_opt_down: "No, la lluvia sigue bajando",
    nino_chart_ask: (p) => `Lluvia anual hasta ${p.w}`, nino_chart_all: (p) => `Lluvia anual ${p.first}–${p.last} (mm)`,
    nino_big: "Un año no es una tendencia",
    nino_sub: (p) => `Con datos hasta ${p.w}, la lluvia parecía subir (${p.s1} mm por año). Con todos los años hasta ${p.last}, baja (${p.s2} mm por año).`,
    nino_leg_peak: "Año más lluvioso", nino_leg_a: (p) => `Hasta ${p.w}: ${p.s1} mm/año`, nino_leg_b: (p) => `Hasta ${p.last}: ${p.s2} mm/año`,
    nino_note: "Por eso miramos la serie completa con Mann-Kendall y la pendiente de Sen, y no un solo año. Ojo: son pocos años de datos, así que la lluvia es una de nuestras tendencias menos firmes.",
    nino_stamp: "PISTA FALSA", nino_ko: "El Niño engaña a muchos detectives",
    // ¿Dato o mito?
    myth_title: "¿Dato o mito?",
    myth_intro: "Antes de cerrar el caso, una última prueba: te diré frases que se escuchan en el valle. ¿Son datos, mitos o no hay pruebas suficientes?",
    myth_kicker: (p) => `¿Dato o mito? · ${p.i} de ${p.n}`,
    myth_true: "Dato", myth_false: "Mito", myth_unk: "Sin pruebas suficientes",
    myth_right: (p) => `¡Correcto! +${p.pts}`, myth_wrong: (p) => `Casi: era «${p.ans}»`,
    myth_next: "Siguiente frase", myth_result: "Ver resultado",
    myth_score: (p) => `${p.k} de ${p.n} correctas`, myth_sum: "Distinguir un dato de un mito es la mitad del trabajo de un detective.",
    claim_temp: "La temperatura del valle sube.",
    expl_temp: (p) => `Dato. Sube ${p.pd} °C por década desde ${p.start} (${p.chg} °C en total), con certeza casi total. Es la señal más firme que encontramos.`,
    claim_rain: "Llueve cada vez menos.",
    expl_rain: (p) => `Dato, pero con cautela. Entre ${p.start} y ${p.end} la lluvia bajó ${p.pct} %, pero son pocos años y El Niño pesa mucho: es una de las tendencias menos firmes.`,
    claim_glacier: "Los glaciares ya desaparecieron.",
    expl_glacier: (p) => `Mito. No medimos el área de los glaciares, pero 5 de los 6 puntos de la Cordillera Blanca siguen nevados casi todo el año. Solo el borde de un glaciar muestra menos nieve (en la época seca pasó de ${p.before} % a ${p.now} % del tiempo): un indicio de retroceso, no una desaparición.`,
    claim_nino: (p) => `${p.peak} fue un año lluvioso, así que ahora llueve más.`,
    expl_nino: (p) => `Mito. ${p.peak} fue el año más lluvioso (${p.mm} mm), pero después la lluvia cayó hasta ${p.low} mm en ${p.lowYear}. Un año extremo no hace una tendencia.`,
    claim_runoff: "El agua de las tormentas que baja al río está aumentando.",
    expl_runoff: (p) => `Sin pruebas suficientes. Los datos no muestran un cambio claro (probabilidad de azar: ${p.p} %).${p.yrs ? ` Harían falta unos ${p.yrs} años más de datos para saberlo.` : ""}`,
    // final
    f_stamp: "CASO RESUELTO", f_title_yes: "Más calor, menos agua.", f_title_no: "El caso sigue abierto.",
    f_p: "La época seca será la más difícil para Huaraz, el riego y la energía.",
    ranks: ["Detective en formación", "Detective experto", "Sherlock del clima"],
    f_points: (p) => `${p.s} de ${p.m} puntos`,
    f_time: "Máquina del tiempo", f_year: "Año",
    f_info: (p) => `<b style="color:#fff">${p.dT}&nbsp;°C</b> · la nieve empieza <b style="color:#fff">${p.m}&nbsp;m</b> más arriba <span class="lostkey"></span> nieve perdida`,
    f_season: "Época del año", f_wet: "Época de lluvias", f_dry: "Época seca",
    f_river: (p) => `El río con el agua subterránea de <b style="color:#fff">${p.yr}</b>: <b style="color:#fff">${p.g}&nbsp;mm/año</b>`,
    f_river_nodata: (p) => `Sin datos de agua subterránea antes de ${p.y}: el río se muestra con el nivel de ${p.y}.`,
    f_sea_dry: (p) => `Mayo–septiembre: el agua subterránea aporta <b style="color:#fff">${p.m}&nbsp;mm/mes</b>, frente a ${p.m2} en diciembre–marzo. Entre los primeros y los últimos 5 años bajó <b style="color:#fff">${p.c}&nbsp;%</b> (${p.c2}&nbsp;% en la época de lluvias). Como ya hay poca agua, queda menos margen. La lluvia de la época seca bajó ${p.rc}&nbsp;% (${p.rc2}&nbsp;% en lluvias), con pocos años de datos.`,
    f_sea_wet: (p) => `Diciembre–marzo: el agua subterránea aporta <b style="color:#fff">${p.m}&nbsp;mm/mes</b>, frente a ${p.m2} en mayo–septiembre. Entre los primeros y los últimos 5 años bajó <b style="color:#fff">${p.c}&nbsp;%</b> (${p.c2}&nbsp;% en la época seca). Toca el botón de época seca para ver el río con menos agua.`,
    card_btn: "Descargar mi tarjeta", card_kicker: "NASA SPACE APPS 2026  ·  TREND DETECTIVE", card_rank_label: "Mi rango de detective",
    card_findings: "MIS 3 HALLAZGOS", card_cta: "¿Y tú? Descubre qué pasa con el agua de Áncash.",
    card_foot: "Datos NASA: MERRA-2, GPM IMERG, GLDAS, MODIS · Mann-Kendall + pendiente de Sen · Equipo Fuerza Espacial",
    aud_title: "Sonido", aud_master: "Volumen general", aud_amb: "Ambiente", aud_sfx: "Efectos", aud_mode: "Ambiente", aud_nature: "Naturaleza", aud_wind: "Solo viento suave", aud_off: "Sin ambiente", aud_mute: "Silenciar todo", aud_unmute: "Activar sonido",
    zone_data: "Datos de tu zona", zone_back: "Volver a la cuenca del Santa",
    lab_btn: "Laboratorio", f_lab: "Laboratorio: trampas, imágenes y sonido",
    f_data: "Ver datos", f_sci: "La ciencia", f_again: "Jugar de nuevo",
    // ciencia
    s_title: "Cómo lo sabemos", s_data: "Los datos",
    s_each: (p) => `<b style="color:#fff">${p.name}</b>: ${p.source}, ${p.start}–${p.end}, promedio mensual sobre la cuenca alta del Santa.`,
    s_dl: "Descargados de NASA GES DISC Giovanni (serie de tiempo promediada por área).",
    s_method: "El método",
    s_m: ["Quitamos el ciclo de las estaciones: cada mes se compara con su propio promedio.",
      "Prueba de Mann-Kendall con corrección de Hamed-Rao: ¿hay una tendencia sostenida o es azar?",
      "Pendiente de Sen: cuánto cambia, resistente a años extremos. “Antes” y “ahora” salen de esa línea.",
      "Certeza: 5 puntos si la probabilidad de azar es menor a 0.1 %, 3 puntos si es menor a 5 %."],
    s_care: "Lo que hay que tener en cuenta",
    s_c: ["MERRA-2 y GLDAS son modelos alimentados con observaciones, no mediciones directas. GLDAS no simula glaciares.",
      "Las celdas son grandes (25–60 km): mezclan nevados, valles y quebradas.",
      "Fenómenos como El Niño pesan mucho en series cortas, como la de lluvia.",
      "La línea de nieve del mapa es ilustrativa: unos 150 m más arriba por cada °C."],
    // explorador
    d_title: "Explorador de datos · Detective del Clima Andino", d_h1: "Explorador de datos",
    d_sub: "Las mismas series de la NASA que usa el juego, para revisarlas a fondo.",
    d_back: "Volver al juego", d_summary: "Resumen del periodo completo",
    d_filters: "Filtros", d_variable: "Variable", d_view: "Vista", d_monthly: "Mensual", d_annual: "Anual",
    d_seasons: "Estaciones", d_raw: "Con estaciones", d_anom: "Sin estaciones", d_period: "Periodo", d_all: "Todo", d_20: "20 años", d_10: "10 años",
    d_search_ph: "Buscar: 2017, marzo, mar 2016…", d_search_aria: "Buscar año o mes", d_reset: "Quitar zoom",
    d_plot_aria: "Gráfico principal. Usa las flechas para recorrer los meses.",
    d_ctx: "Vista general · arrastra para hacer zoom",
    d_h_multi: "¿Las pistas cuentan la misma historia?",
    d_p_multi: "Cada variable en su propio gráfico, alineadas en el tiempo. La línea muestra cuánto se aleja cada año de lo normal (promedio de 12 meses, sin estaciones).",
    d_h_all: "Todos los datos", d_giovanni: "Reproducir en NASA Giovanni", d_csv: "Descargar CSV", d_more: "Mostrar más filas",
    d_leg_year: "Promedio del año", d_leg_month: "Mes a mes", d_leg_12: "Promedio de 12 meses", d_leg_trend: "Tendencia",
    d_vs_normal: (p) => `vs. un ${p.m} normal`, d_measured: (p) => `${p.u} medidos`,
    d_k_before: "Antes → ahora", d_k_change: "Cambio", d_per_dec: "por década:", d_k_cert: "Certeza", d_chance: "Probabilidad de azar:",
    d_k_rec: "Récords", d_lt01: "menos de 0.1 %", d_nochange: "Sin cambio claro",
    d_hi: { temp: "Mes más caluroso", rain: "Mes más lluvioso", other: "Mes más alto" },
    d_lo: { temp: "Mes más frío", rain: "Mes más seco", other: "Mes más bajo" },
    d_badq: "No entendí la búsqueda. Prueba con un año (2017), un mes (marzo) o ambos (mar 2016).",
    d_found: (p) => `${p.n} ${p.year ? "año(s)" : "mes(es)"} encontrados:`, d_none: "Sin resultados en esta variable.",
    d_more_n: (p) => `y ${p.n} más (ver tabla)`,
    d_aria_view: (p) => `Ver ${p.name} en el gráfico principal`, d_series_of: (p) => `Serie de ${p.name}`,
    d_trend: (p) => `Tendencia: ${p.v}`, d_verdict: { up: "sube", down: "baja", flat: "sin cambio claro" },
    d_nodata: "sin datos", d_vs_usual: "vs. lo normal",
    d_col_year: "Año", d_col_month: "Mes", d_col_val: (p) => `Valor (${p.u})`, d_col_vs: "vs. mes normal",
    d_rows: (p) => `${p.n} ${p.year ? "años" : "meses"}${p.range ? " en el periodo elegido" : ""}${p.q ? " que coinciden con la búsqueda" : ""}`,
    d_foot: (p) => `Fuente: ${p.source}, promedio mensual sobre la cuenca alta del río Santa (Áncash, Perú), descargado de NASA GES DISC Giovanni. Tendencia: Mann-Kendall con corrección de Hamed-Rao y pendiente de Sen sobre los meses sin estacionalidad.`,
    d_csv_year: "anio", d_csv_val: "valor", d_csv_diff: "diferencia_con_mes_normal", d_csv_a: "anual", d_csv_m: "mensual",
    months_s: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
    months_l: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  },
  en: {
    doc_title: "Andean Climate Detective",
    brand: "Andean Climate Detective",
    title_h1: "Andean Climate<br>Detective",
    title_p: "Walk the Santa River valley and find out, with NASA data, what is happening to its water.",
    start: "Start the investigation",
    edu_btn: "I am a teacher or educator: just show me the data",
    loading: (p) => `Preparing the valley… ${p.pct}%`,
    data_btn: "Explore the data", sci_btn: "How we know", snd_btn: "Sound",
    lang_code: "ES", lang_title: "Cambiar a español",
    inti_who: "Inti · river guardian", inti_role: "river guardian",
    hint_walk: "walk", hint_drag: "drag", hint_look: "look around", hint_act: "investigate",
    prompt_inv: "Investigate", prompt_again: "View again", prompt_inti: "Talk to Inti",
    next_go: (p) => `Go to clue ${p.n}`, next_back: "Back to Inti",
    tag_todo: (p) => `Clue ${p.n} · to investigate`, tag_done: (p) => `Clue ${p.n} · solved`,
    intro: (p) => [
      "Hello, detective! I'm Inti, guardian of the Santa River.",
      "Behind me is the Cordillera Blanca. Its glaciers give water to this whole valley.",
      "People say the river is not what it used to be. Is that true, or were they just bad years?",
      `NASA watches this valley from space. It left ${p.n} clues along the river.`,
      "At each station, first bet on what happened. Then see what the data say.",
    ],
    talk_first: "Follow the river downstream. The colored lights mark each station.",
    talk_left: (p) => `You're doing well! ${p.n} clue${p.n > 1 ? "s" : ""} left. Look for the next light.`,
    all_clues: "You did it, detective! You have all the clues.",
    fly_over: "Let's look at the valley from above to close the case.",
    close: "Close",
    qu_pending: "Quechua name pending confirmation by speakers",
    qu_note: "* Quechua names pending confirmation by speakers.",
    clue_kicker: (p) => `Clue ${p.i} of ${p.n} · ${p.station}`,
    ask_q: (p) => `Since ${p.start}, what do you think happened to <b>${p.noun}</b>?`,
    opt_up: "Went up", opt_down: "Went down", opt_flat: "Same",
    flat_big: "No clear change", flat_sub: "There is no evidence yet that it has changed",
    than_in: (p) => `${p.what} than in ${p.start}`,
    years_more: (p) => `It would take about <b>${p.n} more years</b> of data to know.`,
    certainty: "Certainty", cert_labels: ["", "very low", "low", "high", "very high", "near total"],
    stamp_none: "NO EVIDENCE", stamp_ok: "CONFIRMED", evidence: { indicio: "TENTATIVE" },
    v_ok: "You got it! +100", v_ko: "The data say otherwise", v_all: "· All correct! +100",
    explore_data: "Explore this data", keep: "Keep exploring", close_case: "Close the case",
    nino_q: (p) => `In <b>${p.peak}</b> it rained <b>${p.mm} mm</b>: the wettest year in the series (${p.pct} % above average), and it coincided with the coastal El Niño. Does that mean it now rains more in the basin?`,
    nino_opt_up: "Yes, it rains more now", nino_opt_down: "No, rainfall keeps falling",
    nino_chart_ask: (p) => `Yearly rainfall up to ${p.w}`, nino_chart_all: (p) => `Yearly rainfall ${p.first}–${p.last} (mm)`,
    nino_big: "One year is not a trend",
    nino_sub: (p) => `With data up to ${p.w}, rainfall looked like it was rising (${p.s1} mm per year). With all the years up to ${p.last}, it falls (${p.s2} mm per year).`,
    nino_leg_peak: "Wettest year", nino_leg_a: (p) => `Up to ${p.w}: ${p.s1} mm/yr`, nino_leg_b: (p) => `Up to ${p.last}: ${p.s2} mm/yr`,
    nino_note: "That is why we look at the whole series with Mann-Kendall and Sen's slope, not at a single year. Careful: there are only a few years of data, so rainfall is one of our least firm trends.",
    nino_stamp: "RED HERRING", nino_ko: "El Niño fools many detectives",
    myth_title: "Fact or myth?",
    myth_intro: "Before closing the case, one last test: I'll read you things people say in the valley. Are they facts, myths, or is there not enough evidence?",
    myth_kicker: (p) => `Fact or myth? · ${p.i} of ${p.n}`,
    myth_true: "Fact", myth_false: "Myth", myth_unk: "Not enough evidence",
    myth_right: (p) => `Correct! +${p.pts}`, myth_wrong: (p) => `Close: it was “${p.ans}”`,
    myth_next: "Next statement", myth_result: "See result",
    myth_score: (p) => `${p.k} of ${p.n} correct`, myth_sum: "Telling a fact from a myth is half of a detective's job.",
    claim_temp: "The valley is getting warmer.",
    expl_temp: (p) => `Fact. It rises ${p.pd} °C per decade since ${p.start} (${p.chg} °C in total), with near-total certainty. It is the firmest signal we found.`,
    claim_rain: "It rains less and less.",
    expl_rain: (p) => `Fact, but with caution. Between ${p.start} and ${p.end} rainfall fell ${p.pct} %, but there are few years of data and El Niño weighs a lot: it is one of the least firm trends.`,
    claim_glacier: "The glaciers have already disappeared.",
    expl_glacier: (p) => `Myth. We did not measure glacier area, but 5 of the 6 points in the Cordillera Blanca are still snow-covered almost all year. Only the edge of one glacier shows less snow (in the dry season it went from ${p.before} % to ${p.now} % of the time): a sign of retreat, not of disappearance.`,
    claim_nino: (p) => `${p.peak} was a rainy year, so it rains more now.`,
    expl_nino: (p) => `Myth. ${p.peak} was the wettest year (${p.mm} mm), but afterwards rainfall dropped to ${p.low} mm in ${p.lowYear}. One extreme year does not make a trend.`,
    claim_runoff: "The storm water running down to the river is increasing.",
    expl_runoff: (p) => `Not enough evidence. The data show no clear change (chance probability: ${p.p} %).${p.yrs ? ` It would take about ${p.yrs} more years of data to know.` : ""}`,
    f_stamp: "CASE SOLVED", f_title_yes: "Hotter, with less water.", f_title_no: "The case is still open.",
    f_p: "The dry season will be the hardest for Huaraz, for irrigation and for power.",
    ranks: ["Detective in training", "Expert detective", "Climate Sherlock"],
    f_points: (p) => `${p.s} of ${p.m} points`,
    f_time: "Time machine", f_year: "Year",
    f_info: (p) => `<b style="color:#fff">${p.dT}&nbsp;°C</b> · snow now starts <b style="color:#fff">${p.m}&nbsp;m</b> higher <span class="lostkey"></span> lost snow`,
    f_season: "Season", f_wet: "Wet season", f_dry: "Dry season",
    f_river: (p) => `The river with the groundwater of <b style="color:#fff">${p.yr}</b>: <b style="color:#fff">${p.g}&nbsp;mm/yr</b>`,
    f_river_nodata: (p) => `No groundwater data before ${p.y}: the river is shown at its ${p.y} level.`,
    f_sea_dry: (p) => `May–September: groundwater supplies <b style="color:#fff">${p.m}&nbsp;mm/month</b>, versus ${p.m2} in December–March. Between the first and last 5 years it fell <b style="color:#fff">${p.c}&nbsp;%</b> (${p.c2}&nbsp;% in the wet season). With so little water to begin with, there is less margin. Dry-season rain fell ${p.rc}&nbsp;% (${p.rc2}&nbsp;% in the wet season), with few years of data.`,
    f_sea_wet: (p) => `December–March: groundwater supplies <b style="color:#fff">${p.m}&nbsp;mm/month</b>, versus ${p.m2} in May–September. Between the first and last 5 years it fell <b style="color:#fff">${p.c}&nbsp;%</b> (${p.c2}&nbsp;% in the dry season). Tap the dry season button to see the river with less water.`,
    card_btn: "Download my card", card_kicker: "NASA SPACE APPS 2026  ·  TREND DETECTIVE", card_rank_label: "My detective rank",
    card_findings: "MY 3 FINDINGS", card_cta: "And you? Find out what is happening to the water in Ancash.",
    card_foot: "NASA data: MERRA-2, GPM IMERG, GLDAS, MODIS · Mann-Kendall + Sen's slope · Team Fuerza Espacial",
    aud_title: "Sound", aud_master: "Master volume", aud_amb: "Ambience", aud_sfx: "Effects", aud_mode: "Ambience", aud_nature: "Nature", aud_wind: "Soft wind only", aud_off: "No ambience", aud_mute: "Mute all", aud_unmute: "Turn sound on",
    zone_data: "Your area data", zone_back: "Back to the Santa basin",
    lab_btn: "Lab", f_lab: "Lab: traps, imagery and sound",
    f_data: "View data", f_sci: "The science", f_again: "Play again",
    s_title: "How we know", s_data: "The data",
    s_each: (p) => `<b style="color:#fff">${p.name}</b>: ${p.source}, ${p.start}–${p.end}, monthly average over the upper Santa basin.`,
    s_dl: "Downloaded from NASA GES DISC Giovanni (area-averaged time series).",
    s_method: "The method",
    s_m: ["We remove the seasonal cycle: each month is compared with its own average.",
      "Mann-Kendall test with Hamed-Rao correction: is there a sustained trend, or is it chance?",
      "Sen's slope: how much it changes, robust to extreme years. “Before” and “now” come from that line.",
      "Certainty: 5 points if the chance probability is below 0.1 %, 3 points if it is below 5 %."],
    s_care: "What to keep in mind",
    s_c: ["MERRA-2 and GLDAS are models fed with observations, not direct measurements. GLDAS does not simulate glaciers.",
      "The grid cells are large (25–60 km): they mix snow peaks, valleys and ravines.",
      "Phenomena such as El Niño weigh a lot in short series, like the rainfall one.",
      "The snow line on the map is illustrative: about 150 m higher per °C."],
    d_title: "Data explorer · Andean Climate Detective", d_h1: "Data explorer",
    d_sub: "The same NASA series the game uses, to check them in depth.",
    d_back: "Back to the game", d_summary: "Summary of the full period",
    d_filters: "Filters", d_variable: "Variable", d_view: "View", d_monthly: "Monthly", d_annual: "Annual",
    d_seasons: "Seasons", d_raw: "With seasons", d_anom: "Seasons removed", d_period: "Period", d_all: "All", d_20: "20 years", d_10: "10 years",
    d_search_ph: "Search: 2017, March, mar 2016…", d_search_aria: "Search year or month", d_reset: "Reset zoom",
    d_plot_aria: "Main chart. Use the arrow keys to move through the months.",
    d_ctx: "Overview · drag to zoom",
    d_h_multi: "Do the clues tell the same story?",
    d_p_multi: "Each variable in its own chart, aligned in time. The line shows how far each year is from normal (12-month average, seasons removed).",
    d_h_all: "All the data", d_giovanni: "Reproduce in NASA Giovanni", d_csv: "Download CSV", d_more: "Show more rows",
    d_leg_year: "Yearly average", d_leg_month: "Month by month", d_leg_12: "12-month average", d_leg_trend: "Trend",
    d_vs_normal: (p) => `vs. a normal ${p.m}`, d_measured: (p) => `${p.u} measured`,
    d_k_before: "Before → now", d_k_change: "Change", d_per_dec: "per decade:", d_k_cert: "Certainty", d_chance: "Chance probability:",
    d_k_rec: "Records", d_lt01: "less than 0.1 %", d_nochange: "No clear change",
    d_hi: { temp: "Warmest month", rain: "Wettest month", other: "Highest month" },
    d_lo: { temp: "Coldest month", rain: "Driest month", other: "Lowest month" },
    d_badq: "I didn't understand the search. Try a year (2017), a month (March) or both (mar 2016).",
    d_found: (p) => `${p.n} ${p.year ? "year(s)" : "month(s)"} found:`, d_none: "No results for this variable.",
    d_more_n: (p) => `and ${p.n} more (see table)`,
    d_aria_view: (p) => `View ${p.name} in the main chart`, d_series_of: (p) => `${p.name} series`,
    d_trend: (p) => `Trend: ${p.v}`, d_verdict: { up: "rising", down: "falling", flat: "no clear change" },
    d_nodata: "no data", d_vs_usual: "vs. normal",
    d_col_year: "Year", d_col_month: "Month", d_col_val: (p) => `Value (${p.u})`, d_col_vs: "vs. normal month",
    d_rows: (p) => `${p.n} ${p.year ? "years" : "months"}${p.range ? " in the chosen period" : ""}${p.q ? " matching the search" : ""}`,
    d_foot: (p) => `Source: ${p.source}, monthly average over the upper Santa River basin (Áncash, Peru), downloaded from NASA GES DISC Giovanni. Trend: Mann-Kendall with Hamed-Rao correction and Sen's slope on the deseasonalised months.`,
    d_csv_year: "year", d_csv_val: "value", d_csv_diff: "difference_from_normal_month", d_csv_a: "annual", d_csv_m: "monthly",
    months_s: ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"],
    months_l: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  },
};


// Textos genéricos que reemplazan a los del Santa cuando el usuario carga los datos de su propia zona (window.ZONE).
const ZSTR = {
  es: {
    title_p: "Recorre el valle y descubre, con datos de la NASA, qué le está pasando al agua de tu zona.",
    intro: (p) => [
      "¡Hola, detective! Soy Inti, guardián del río.",
      "Hoy investigamos tu zona con los datos que cargaste desde NASA Giovanni.",
      "La gente dice que el clima y el agua ya no son los mismos. ¿Será cierto o solo fueron años malos?",
      `La NASA mide tu zona desde el espacio. Dejó ${p.n} pistas a lo largo del río.`,
      "En cada estación, primero apuesta qué pasó. Luego mira lo que dicen los datos.",
    ],
    f_p: "Revisa en «Cómo lo sabemos» qué tan firme es cada resultado antes de sacar conclusiones.",
    card_cta: "¿Y tú? Descubre qué pasa con el agua de tu zona.",
    s_each: (p) => `<b style="color:#fff">${p.name}</b>: ${p.source}, ${p.start}–${p.end}, promedio mensual sobre la zona que descargaste de Giovanni.`,
    d_foot: (p) => `Fuente: ${p.source}, promedio mensual sobre la zona cargada por el usuario, descargado de NASA GES DISC Giovanni. Tendencia: Mann-Kendall con corrección de Hamed-Rao y pendiente de Sen sobre las anomalías mensuales.`,
  },
  en: {
    title_p: "Walk the valley and find out, with NASA data, what is happening to the water in your area.",
    intro: (p) => [
      "Hello, detective! I'm Inti, guardian of the river.",
      "Today we investigate your area with the data you loaded from NASA Giovanni.",
      "People say the climate and the water are no longer the same. Is it true, or were they just bad years?",
      `NASA measures your area from space. It left ${p.n} clues along the river.`,
      "At each station, first bet on what happened. Then see what the data say.",
    ],
    f_p: "Check “How we know” to see how firm each result is before drawing conclusions.",
    card_cta: "And you? Find out what is happening to the water in your area.",
    s_each: (p) => `<b style="color:#fff">${p.name}</b>: ${p.source}, ${p.start}–${p.end}, monthly average over the area you downloaded from Giovanni.`,
    d_foot: (p) => `Source: ${p.source}, monthly average over the user-loaded area, downloaded from NASA GES DISC Giovanni. Trend: Mann-Kendall with Hamed-Rao correction and Sen's slope on monthly anomalies.`,
  },
};
const inZone = () => typeof window !== "undefined" && !!window.ZONE;

export function t(key, p) {
  const v = (inZone() ? ZSTR[lang][key] : undefined) ?? STR[lang][key] ?? STR.es[key] ?? key;
  return typeof v === "function" ? v(p || {}) : v;
}

/** Traduce los elementos marcados en el HTML: data-i18n (contenido), data-i18n-ph, data-i18n-aria, data-i18n-title. */
export function applyStatic(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
  root.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  root.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  root.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  root.querySelectorAll(".js-lang").forEach((el) => { el.textContent = t("lang_code"); el.title = t("lang_title"); el.setAttribute("aria-label", t("lang_title")); });
  document.title = t(document.body.dataset.titleKey || "doc_title");
}
