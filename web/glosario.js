// Glosario emergente: envuelve términos técnicos en una explicación de una línea.
// Funciona con ratón (pasar por encima), teclado (Tab) y dedo (tocar).
import { getLang } from "./i18n.js";

const G = {
  es: [
    [/Mann-Kendall/g, "Prueba estadística que revisa si una serie tiende a subir o bajar, sin suponer que el cambio sea una línea recta."],
    [/Hamed-Rao/g, "Corrección que evita falsas alarmas cuando un mes se parece al anterior (autocorrelación)."],
    [/[Pp]endiente de Sen|[Tt]endencia de Sen/g, "Cuánto cambia la variable por año o por década. Usa la mediana de todas las pendientes, así un año extremo no la distorsiona."],
    [/\bp-valor\b|\bp\s?(?:=|<|&lt;)\s?0?\.\d+/g, "Probabilidad de ver una tendencia así de fuerte si en realidad no hubiera ninguna. Cuanto más pequeño, más confiable: menos de 0.05 se considera significativo."],
    [/[Aa]nomal[íi]as?/g, "Diferencia entre el valor de un mes y el promedio de ese mismo mes. Quita la estacionalidad (lluvias vs. seca) para ver el cambio de fondo."],
    [/\b[Cc]erteza\b/g, "Qué tan seguros estamos, de 1 a 5, según el p-valor: 5 = p < 0.001, 4 = p < 0.01, 3 = p < 0.05, 2 = p < 0.2, 1 = no se puede afirmar."],
    [/\b[Ss]ignificativ[ao]s?\b/g, "Que la tendencia es lo bastante clara como para no deberse al azar (p-valor menor que 0.05)."],
    [/\bautocorrelación\b/g, "Cuando cada dato se parece al anterior. Si no se corrige, hace que las tendencias parezcan más seguras de lo que son."],
    [/\bcaudal base\b/g, "El agua subterránea que alimenta al río cuando no llueve. Es la que sostiene el valle en la época seca."],
    [/\bescorrent[íi]a\b/gi, "Agua de lluvia que corre por la superficie hacia el río en lugar de infiltrarse en el suelo."],
  ],
  en: [
    [/Mann-Kendall/g, "A statistical test that checks whether a series tends to go up or down, without assuming the change is a straight line."],
    [/Hamed-Rao/g, "A correction that avoids false alarms when one month resembles the previous one (autocorrelation)."],
    [/Sen's slope|Sen slope|Sen trend/g, "How much the variable changes per year or per decade. It uses the median of all slopes, so one extreme year cannot distort it."],
    [/\bp-value\b|\bp\s?(?:=|<|&lt;)\s?0?\.\d+/g, "The chance of seeing a trend this strong if there were really none. The smaller, the more reliable: below 0.05 counts as significant."],
    [/\banomal(?:y|ies)\b/gi, "The difference between a month's value and the average for that same month. It removes the seasons (wet vs. dry) to show the underlying change."],
    [/\b[Cc]ertainty\b/g, "How sure we are, from 1 to 5, based on the p-value: 5 = p < 0.001, 4 = p < 0.01, 3 = p < 0.05, 2 = p < 0.2, 1 = cannot be claimed."],
    [/\b[Ss]ignifican(?:t|ce)\b/g, "The trend is clear enough that it is unlikely to be chance (p-value below 0.05)."],
    [/\bautocorrelation\b/g, "When each data point resembles the previous one. Left uncorrected, it makes trends look more certain than they are."],
    [/\bbase flow\b/gi, "Groundwater that feeds the river when it does not rain. It is what sustains the valley in the dry season."],
    [/\brunoff\b/gi, "Rainwater that flows over the surface to the river instead of soaking into the ground."],
  ],
};

const SKIP = "a, button, input, textarea, select, svg, script, style, .gl, .nogloss, kbd";

export function glossify(root) {
  if (!root) return;
  const rules = G[getLang()] || G.es;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (!n.nodeValue.trim() || (n.parentElement && n.parentElement.closest(SKIP)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const text = node.nodeValue, hits = [];
    rules.forEach(([re, tip]) => { re.lastIndex = 0; let m; while ((m = re.exec(text))) hits.push({ a: m.index, b: m.index + m[0].length, tip }); });
    if (!hits.length) continue;
    hits.sort((x, y) => x.a - y.a);
    const frag = document.createDocumentFragment(); let at = 0;
    for (const h of hits) {
      if (h.a < at) continue;   // solapado con otro término
      frag.append(text.slice(at, h.a));
      const s = document.createElement("span"); s.className = "gl"; s.tabIndex = 0; s.dataset.tip = h.tip; s.setAttribute("role", "button");
      s.setAttribute("aria-label", `${text.slice(h.a, h.b)}: ${h.tip}`); s.textContent = text.slice(h.a, h.b);
      frag.append(s); at = h.b;
    }
    frag.append(text.slice(at));
    node.replaceWith(frag);
  }
}

// Burbuja única que sigue al término activo (no se recorta dentro de paneles con scroll)
let tipEl = null, cur = null;
function show(el) {
  if (!tipEl) { tipEl = document.createElement("div"); tipEl.id = "glTip"; tipEl.setAttribute("role", "tooltip"); document.body.appendChild(tipEl); }
  cur = el; tipEl.textContent = el.dataset.tip; tipEl.classList.add("on");
  const r = el.getBoundingClientRect(), w = Math.min(320, innerWidth - 24);
  tipEl.style.width = `${w}px`;
  const left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
  const h = tipEl.offsetHeight, above = r.top - h - 10 > 8;
  tipEl.style.left = `${left}px`; tipEl.style.top = `${above ? r.top - h - 10 : r.bottom + 10}px`;
}
function hide() { cur = null; if (tipEl) tipEl.classList.remove("on"); }

let wired = false;
export function autoGloss(selectors) {
  const run = () => selectors.forEach((s) => document.querySelectorAll(s).forEach(glossify));
  let pending = 0;
  const obs = new MutationObserver(() => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; run(); }); });
  obs.observe(document.body, { childList: true, subtree: true });
  run();
  if (wired) return; wired = true;
  document.addEventListener("pointerover", (e) => { const g = e.target.closest && e.target.closest(".gl"); if (g && e.pointerType === "mouse") show(g); });
  document.addEventListener("pointerout", (e) => { const g = e.target.closest && e.target.closest(".gl"); if (g && e.pointerType === "mouse" && g === cur) hide(); });
  document.addEventListener("focusin", (e) => { if (e.target.classList && e.target.classList.contains("gl")) show(e.target); });
  document.addEventListener("focusout", (e) => { if (e.target === cur) hide(); });
  document.addEventListener("click", (e) => { const g = e.target.closest && e.target.closest(".gl"); if (g) { e.stopPropagation(); cur === g ? hide() : show(g); } else hide(); }, true);
  addEventListener("scroll", hide, true); addEventListener("resize", hide);
}
