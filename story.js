"use strict";

/*
 * Story timeline. Steps run in order:
 *  - text:    gothic lettering typed letter by letter (on black at the start,
 *             over the waving flag once the story is over)
 *  - chapter: black title card between chapters
 *  - slide:   documentary-style slide (photo + text + source)
 * The last step must be a "text" step: it stays on screen with the countdown.
 *
 * Every factual claim keeps its source, and legal status words
 * (investigado, acusado, condenado) are deliberate: do not change them
 * without checking the current state of each case.
 */
window.STORY = [
  // ---------- Opening: short prologue that only sets the scene (facts live in the chapters) ----------
  // Dates checked: forced out as PSOE leader 01/10/2016, wins primaries 21/05/2017,
  // motion of no confidence 01/06/2018.
  { type: "text", text: "Madrid, España.", step: 0.1, hold: 1.4 },
  { type: "text", text: "Octubre de 2016.", step: 0.1, hold: 1.4 },
  { type: "text", text: "Derribado por su propio partido, un personajillo con más ambición que escrúpulos empieza a conspirar en las sombras.", step: 0.05, hold: 2.2, long: true },
  { type: "text", text: "Siete meses después, recupera el PSOE en unas primarias.", step: 0.05, hold: 1.8, long: true },
  { type: "text", text: "Y apenas un año más tarde entra en la Moncloa sin haber ganado unas elecciones.", step: 0.05, hold: 2.2, long: true },
  { type: "text", text: "Una de las manchas más negras de la democracia española.", step: 0.06, hold: 2.2 },
  { type: "text", text: "Y solo era el principio de la pesadilla...", step: 0.08, hold: 2.4 },

  // ---------- I ----------
  { type: "chapter", num: "I", title: "La llegada al poder", date: "2018" },
  {
    type: "slide",
    kicker: "1 de junio de 2018",
    headline: "Moción de censura",
    body: "180 votos a favor, 169 en contra. Pedro Sánchez llega a la presidencia sin haber ganado unas elecciones.",
    source: "Congreso de los Diputados · Diario de Sesiones nº 126 (XII Legislatura)",
    image: "img/mocion.jpg",
    credit: "Foto: Pool Moncloa / Diego Crespo (31/05/2018) · Ministerio de la Presidencia. Gobierno de España · Wikimedia Commons",
  },

  // ---------- II ----------
  { type: "chapter", num: "II", title: "El precio del poder", date: "2021 – 2024" },
  {
    type: "slide",
    kicker: "Junio de 2021",
    headline: "Indultos",
    body: "El Gobierno indulta a los nueve líderes del procés condenados por el Tribunal Supremo.",
    source: "BOE, 23 de junio de 2021",
    image: "img/sanchez.jpg",
    focus: "center 12%",
    credit: "Foto: Pool Moncloa (23/03/2023) · Ministerio de la Presidencia. Gobierno de España · Wikimedia Commons",
  },
  {
    type: "slide",
    kicker: "Noviembre de 2023",
    headline: "Investidura",
    body: "Sánchez es investido con 179 votos tras pactar con ERC, Junts, EH Bildu y PNV.",
    source: "Congreso de los Diputados, 16 de noviembre de 2023",
    image: "img/congreso.jpg",
    credit: "Foto: AMPERIO / Wikimedia Commons / CC BY-SA 4.0",
  },
  {
    type: "slide",
    kicker: "Mayo de 2024",
    headline: "Ley de Amnistía",
    body: "Aprobada por 177 votos frente a 172. Fue la condición de Junts y ERC para investir a Sánchez.",
    source: "Congreso, 30/05/2024 · BOE, Ley Orgánica 1/2024",
  },

  // ---------- III ----------
  { type: "chapter", num: "III", title: "La corrupción", date: "2025 – 2026" },
  {
    type: "slide",
    kicker: "Noviembre de 2025",
    headline: "El fiscal general, condenado",
    body: "El Supremo condena a Álvaro García Ortiz a 2 años de inhabilitación por revelación de secretos. Primer fiscal general en ejercicio condenado.",
    source: "Tribunal Supremo, sentencia de 20/11/2025",
  },
  {
    type: "slide",
    kicker: "2025 – 2026",
    headline: "Santos Cerdán",
    body: "El ex número 3 del PSOE pasó cinco meses en prisión provisional. Sigue investigado en varias causas.",
    source: "Audiencia Nacional · El Debate · Euronews",
  },
  {
    type: "slide",
    kicker: "Mayo de 2026",
    headline: "Caso Plus Ultra",
    body: "El expresidente Zapatero, investigado por la Audiencia Nacional por el rescate de 53 millones a Plus Ultra.",
    source: "Audiencia Nacional · Maldita.es · The Objective",
  },
  {
    type: "slide",
    kicker: "Junio de 2026",
    headline: "Caso Koldo",
    body: "El Supremo condena al exministro José Luis Ábalos a 24 años de prisión y a su asesor Koldo García a 19, por organización criminal, cohecho y malversación.",
    source: "Tribunal Supremo · STS 418/2026",
    image: "img/abalos.jpg",
    focus: "center 25%",
    credit: "Foto: PSOE Extremadura / Wikimedia Commons / CC BY 2.0",
  },
  {
    type: "slide",
    kicker: "Julio de 2026",
    headline: "El hermano del presidente",
    body: "David Sánchez, condenado a 9 años de inhabilitación por prevaricación. La sentencia está recurrida.",
    source: "Audiencia Provincial de Badajoz, 14/07/2026",
  },
  {
    type: "slide",
    kicker: "Septiembre de 2026",
    headline: "La esposa del presidente",
    body: "Begoña Gómez irá a juicio ante un jurado popular por presunto tráfico de influencias y malversación.",
    source: "Audiencia Provincial de Madrid · Infobae · Euronews",
  },

  // ---------- IV ----------
  { type: "chapter", num: "IV", title: "Sin casa", date: "Vivienda" },
  {
    type: "slide",
    kicker: "2026",
    headline: "Alquiler en máximos",
    body: "El alquiler marca máximos históricos: 15,1 €/m² de media en octubre de 2026.",
    source: "idealista, informes de julio y octubre de 2026",
  },
  {
    type: "slide",
    kicker: "2º trimestre de 2026",
    headline: "Comprar, imposible",
    body: "El precio de la vivienda sube un 12,2% en solo un año.",
    source: "INE · Índice de Precios de Vivienda (IPV), 2T 2026",
  },
  {
    type: "slide",
    kicker: "Una generación atrapada",
    headline: "30,2 años",
    body: "Es la edad media de emancipación. Solo el 14,5% de los jóvenes ha podido irse de casa.",
    source: "Consejo de la Juventud de España · Balance 2025",
  },

  // ---------- V ----------
  { type: "chapter", num: "V", title: "Fronteras abiertas", date: "Inmigración" },
  {
    type: "slide",
    kicker: "Llegadas irregulares · 2026",
    headline: "+39,4% en un año",
    body: "Hasta el 15 de noviembre ya se superan todas las llegadas de 2025.",
    source: "Ministerio del Interior · Informe quincenal, 15/11/2026",
    stat: {
      from: { label: "2025 (año completo)", value: 36775 },
      to: { label: "2026 (hasta 15/11)", value: 44238 },
    },
  },
  {
    type: "slide",
    kicker: "Canarias, 2024",
    headline: "Récord histórico",
    body: "46.843 llegadas en un año, más que en la crisis de los cayucos de 2006.",
    source: "Ministerio del Interior · RTVC · Euronews",
  },
  {
    type: "slide",
    kicker: "Abril – junio de 2026",
    headline: "Regularización masiva",
    body: "La regularización extraordinaria recibe 1.174.978 solicitudes en tres meses.",
    source: "Ministerio de Inclusión · La Moncloa, julio de 2026",
  },

  // ---------- VI ----------
  { type: "chapter", num: "VI", title: "La factura", date: "Economía" },
  {
    type: "slide",
    kicker: "Deuda pública",
    headline: "Récord en euros",
    body: "Cada español debe hoy más que nunca.",
    source: "Banco de España · 2T 2018 y septiembre de 2026",
    stat: {
      from: { label: "2018", value: 1.16, decimals: 2, suffix: " bill. €" },
      to: { label: "2026", value: 1.77, decimals: 2, suffix: " bill. €" },
    },
  },
  {
    type: "slide",
    kicker: "Paro juvenil",
    headline: "Uno de cada cuatro",
    body: "Casi el 24% de los jóvenes menores de 25 años está en paro, frente al 15,5% de media en la UE.",
    source: "Eurostat · septiembre de 2026",
  },
  {
    type: "slide",
    kicker: "Riqueza por habitante",
    headline: "Estancados",
    body: "El PIB per cápita sigue en el 92% de la media europea, prácticamente igual que en 2018.",
    source: "Eurostat · PIB per cápita en paridad de poder adquisitivo",
  },

  // ---------- Closing ----------
  { type: "text", text: "Pero España nunca se rinde...", step: 0.11, hold: 1.8 },
  { type: "text", text: "¡España, una, grande y libre!", step: 0.09, hold: 2.5 },
  {
    type: "text",
    text: "Este domingo tenemos la oportunidad de un nuevo amanecer.",
    step: 0.05,
    hold: 2.5,
    long: true,
  },
  { type: "text", text: "Por eso, más que nunca...", step: 0.1, hold: 1.5 },
  { type: "text", text: "¡Arriba España!", step: 0.12 },
];
