// Personajes locales (ilustrativos) y nombres en quechua de cada estación.
// Para editar: cambia los textos aquí; game.js solo los lee con persona(id) y quechua(id).
import { getLang } from "./i18n.js";

// Ponlo en true cuando hablantes de quechua hayan confirmado los nombres de QUECHUA.
export const QUECHUA_CONFIRMADO = false;

const PERSONAS = {
  temp: {
    initials: "R", color: "#fb923c",
    es: { name: "Rosa", role: "comerciante, Huaraz", q: "En el mercado todos dicen que cada año hace más calor. ¿Es verdad, o solo lo sentimos nosotros?",
      a: "Para Rosa: sí. El calor que se siente en el valle está en los datos, y es una de las señales más firmes del estudio." },
    en: { name: "Rosa", role: "market vendor, Huaraz", q: "At the market everyone says it gets hotter every year. Is that true, or are we just imagining it?",
      a: "For Rosa: yes. The warming people feel in the valley shows up in the data, and it is one of the firmest signals in the study." },
  },
  rain: {
    initials: "A", color: "#38bdf8",
    es: { name: "Don Aurelio", role: "agricultor, Yungay", q: "Cuando yo era niño llovía más. ¿Ahora llueve menos o es que ya no me acuerdo bien?",
      a: "Para Don Aurelio: los datos apuntan a menos lluvia, pero con cautela. Son pocos años y El Niño mueve mucho la serie." },
    en: { name: "Don Aurelio", role: "farmer, Yungay", q: "When I was a boy it rained more. Does it rain less now, or do I just not remember well?",
      a: "For Don Aurelio: the data point to less rain, but with caution. There are few years and El Niño moves the series a lot." },
  },
  elnino: {
    initials: "L", color: "#fbbf24",
    es: { name: "Profesor Lucho", role: "docente de secundaria, Caraz", q: "Mis alumnos preguntan si ese año tan lluvioso quiere decir que ahora llueve más. ¿Qué les respondo?",
      a: "Para el profesor Lucho: un año extremo no es una tendencia. Hay que mirar toda la serie, no solo el pico." },
    en: { name: "Professor Lucho", role: "high-school teacher, Caraz", q: "My students ask whether that very rainy year means it now rains more. What do I tell them?",
      a: "For Professor Lucho: one extreme year is not a trend. Look at the whole series, not just the peak." },
  },
  snow: {
    initials: "M", color: "#93c5fd",
    es: { name: "Mario", role: "guía de montaña, Huaraz", q: "Subo al borde del glaciar cada temporada. ¿Hay menos nieve ahí que antes, o solo es mi impresión?",
      a: "Para Mario: hay un indicio de menos nieve en el borde del glaciar, pero sale de un solo punto. Falta confirmarlo con más." },
    en: { name: "Mario", role: "mountain guide, Huaraz", q: "I climb to the glacier edge every season. Is there less snow there than before, or is it just my impression?",
      a: "For Mario: there is a hint of less snow at the glacier edge, but it comes from a single point. It still needs confirming with more." },
  },
  ground: {
    initials: "F", color: "#2dd4bf",
    es: { name: "Doña Felicia", role: "agricultora, Carhuaz", q: "En la época seca mi chacra vive del agua que baja del cerro. ¿Me alcanzará el agua para regar?",
      a: "Para Doña Felicia: el agua subterránea que sostiene al río en la época seca viene bajando, y con alta certeza. Conviene planificar el riego con cuidado." },
    en: { name: "Doña Felicia", role: "farmer, Carhuaz", q: "In the dry season my field lives on the water that comes down from the mountain. Will I have enough water to irrigate?",
      a: "For Doña Felicia: the groundwater that sustains the river in the dry season has been declining, with high certainty. It is wise to plan irrigation carefully." },
  },
  runoff: {
    initials: "J", color: "#a78bfa",
    es: { name: "Jorge", role: "operador de una central hidroeléctrica", q: "Yo vigilo el caudal todos los días. Cuando llueve fuerte, ¿baja cada vez más o menos agua que antes?",
      a: "Para Jorge: en el agua que escurre tras la lluvia los datos no muestran una tendencia clara, ni al alza ni a la baja." },
    en: { name: "Jorge", role: "hydropower plant operator", q: "I watch the river flow every day. When it rains hard, does more or less water come down than before?",
      a: "For Jorge: in the water that runs off after rain the data show no clear trend, neither up nor down." },
  },
};

// Nombres en quechua (ancashino / sureño pueden variar). Lista de PENDIENTES de confirmar: ver QUECHUA_CONFIRMADO.
const QUECHUA = {
  temp: { q: "Q'uñi", es: "cálido", en: "warm" },
  rain: { q: "Para", es: "lluvia", en: "rain" },
  snow: { q: "Rit'i", es: "nieve", en: "snow" },
  ground: { q: "Yaku", es: "agua", en: "water" },
  runoff: { q: "Chaka", es: "puente", en: "bridge" },
};

export const persona = (id) => {
  const p = PERSONAS[id]; if (!p || window.ZONE) return null;
  return { initials: p.initials, color: p.color, ...p[getLang()] };
};
export const quechua = (id) => {
  const q = QUECHUA[id]; if (!q || window.ZONE) return null;
  return { word: q.q, gloss: q[getLang()], pending: !QUECHUA_CONFIRMADO };
};
