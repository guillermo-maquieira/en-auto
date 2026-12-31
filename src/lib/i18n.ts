export type Language = "en" | "es";

const en = {
  metaTitle: "By Car: compare Uber, Cabify and DiDi fares",
  metaDescription:
    "Enter a pickup and destination to see estimated Uber, Cabify and DiDi fares side by side, cheapest first, in 16 countries.",
  brand: "By Car",
  language: "Language",
  english: "English",
  spanish: "Español",
  heroTitle: "Compare the fare before you pick the app",
  heroSubtitle: "Estimated Uber, Cabify and DiDi prices for the same trip, cheapest first.",
  pickup: "Pickup",
  destination: "Destination",
  addressOrPlace: "Address or place",
  swap: "Swap pickup and destination",
  trafficDemand: "Traffic and demand",
  demand: { live: "Live now", quiet: "Quiet", normal: "Normal", busy: "Rush hour or rain" },
  liveDescription:
    "Live uses the current time at pickup and typical rush-hour patterns. It is not a live traffic feed.",
  liveWaiting: "Choose a pickup and destination to see the current demand.",
  liveStatus: (time: string, level: string) => `${time} at pickup · ${level}`,
  tryTrip: "Try a trip",
  examples: {
    buenosAires: "Buenos Aires: Obelisco to Aeroparque",
    madrid: "Madrid: Puerta del Sol to Barajas",
    mexicoCity: "Mexico City: Roma Norte to the airport",
  },
  nothingTitle: "Nothing to compare here",
  nothingText:
    "Fewer than two of Uber, Cabify and DiDi run rides in this country. The covered countries are listed below.",
  borderTitle: "That trip crosses a border",
  borderText:
    "These apps price trips within one country. Choose a pickup and destination in the same country.",
  routeErrorTitle: "The route did not load",
  routeErrorText: "The routing service is not responding, so the distance is unknown.",
  tryAgain: "Try again",
  workingRoute: "Working out the route",
  noRoadTitle: "No road connects these points",
  noRoadText: "Pick a different pickup or destination.",
  tooFarTitle: "Too far for a city ride",
  tooFarText: (km: number, max: number) =>
    `This trip is ${km} km. Ride apps rarely accept trips over ${max} km, so there is no fair estimate.`,
  footer: "Independent comparison. Not affiliated with Uber, Cabify, DiDi or 99.",
  mapLabel: "Trip map",
  comparisonLabel: "Fare comparison",
  clear: (label: string) => `Clear ${label.toLowerCase()}`,
  useMyLocation: "Use my location",
  locationUnsupported: "Your browser cannot share a location. Type an address instead.",
  noAddress: "No address found here. Type one instead.",
  addressLookupFailed: "Could not look up your address. Type one instead.",
  locationRefused: "Location access was refused. Type an address instead.",
  suggestions: (label: string) => `${label} suggestions`,
  searching: "Searching…",
  searchError: "Address search is not responding. Try again in a moment.",
  nothingFound: "Nothing found. Try adding the city name.",
  notCovered: "Not covered",
  basis: {
    published: "Based on published fares",
    compared: "Based on price checks",
    rough: "Rough estimate",
  },
  uberLink: "Open this trip in Uber",
  cabifyLink: "Go to Cabify",
  didiLink: "Go to DiDi",
  ninetyNineLink: "Go to 99",
  tooCloseTitle: "Too close to call",
  tooCloseText: (names: string, count: number) =>
    `${names} should cost about the same. Check ${count > 2 ? "all of them" : "both"} before you book.`,
  mayBeCheapest: (name: string) => `${name} may be cheapest`,
  looksCheapest: (name: string) => `${name} looks cheapest`,
  unsureText: (saving: string, last: string) =>
    `About ${saving} less than ${last}, but local price data is thin. Check both.`,
  sureText: (saving: string, last: string) => `About ${saving} less than ${last} for this trip.`,
  tripStats: (km: string, minutes: number) => `${km} km, about ${minutes} min`,
  likely: "Likely",
  to: "to",
  whyPrice: "Why this price",
  missingNotOperating: (name: string, country: string) => `${name} does not operate in ${country}.`,
  missingNotListed: (name: string) => `${name} does not list this pickup area.`,
  estimateNote:
    "Estimates for the standard car, before tolls, airport fees and promo codes. Smaller towns may not have every app.",
  countriesTitle: (count: number) => `${count} countries with a choice`,
  countriesText:
    "Only countries where at least two of the three companies run rides are included. Elsewhere there is nothing to compare.",
  howEstimate: "How the estimate works",
  howEstimate1:
    "Each fare adds a starting price, the distance and the driving time, using local rates for each app. Rush hour raises both the time and the price.",
  howEstimate2:
    "Cabify publishes its rates by city. Uber publishes average prices for airports and cities. DiDi publishes neither, so its rates come from price checks others have run against Uber.",
  howEstimate3: (checked: string) =>
    `None of this is a live quote. The apps set the final price when you request, so open the top two before you book. Rates were checked on ${checked}.`,
  howEstimate4:
    "The addresses you type go to OpenStreetMap-based search and routing services to find the route. They are not saved here.",
  coverageCaption: "Apps available in each country",
  country: "Country",
  yes: "Yes",
  no: "No",
  as: "as",
};

export type Copy = typeof en;

const es: Copy = {
  metaTitle: "En Auto: compara tarifas de Uber, Cabify y DiDi",
  metaDescription:
    "Ingresa un origen y un destino para ver tarifas estimadas de Uber, Cabify y DiDi lado a lado, de la más barata a la más cara, en 16 países.",
  brand: "En Auto",
  language: "Idioma",
  english: "English",
  spanish: "Español",
  heroTitle: "Compara la tarifa antes de elegir la app",
  heroSubtitle:
    "Precios estimados de Uber, Cabify y DiDi para el mismo viaje, del más barato al más caro.",
  pickup: "Origen",
  destination: "Destino",
  addressOrPlace: "Dirección o lugar",
  swap: "Intercambiar origen y destino",
  trafficDemand: "Tráfico y demanda",
  demand: {
    live: "Ahora en vivo",
    quiet: "Tranquilo",
    normal: "Normal",
    busy: "Hora pico o lluvia",
  },
  liveDescription:
    "Ahora usa la hora actual del origen y patrones típicos de hora pico. No es una fuente de tráfico en vivo.",
  liveWaiting: "Elige un origen y un destino para ver la demanda actual.",
  liveStatus: (time: string, level: string) => `${time} en el origen · ${level}`,
  tryTrip: "Prueba un viaje",
  examples: {
    buenosAires: "Buenos Aires: Obelisco a Aeroparque",
    madrid: "Madrid: Puerta del Sol a Barajas",
    mexicoCity: "Ciudad de México: Roma Norte al aeropuerto",
  },
  nothingTitle: "No hay nada que comparar aquí",
  nothingText:
    "En este país, menos de dos de Uber, Cabify y DiDi ofrecen viajes. Los países cubiertos aparecen abajo.",
  borderTitle: "Ese viaje cruza una frontera",
  borderText:
    "Estas apps calculan viajes dentro de un mismo país. Elige un origen y un destino en el mismo país.",
  routeErrorTitle: "No se pudo cargar la ruta",
  routeErrorText: "El servicio de rutas no responde, así que no conocemos la distancia.",
  tryAgain: "Intentar de nuevo",
  workingRoute: "Calculando la ruta",
  noRoadTitle: "No hay una ruta por carretera entre estos puntos",
  noRoadText: "Elige otro origen o destino.",
  tooFarTitle: "Demasiado lejos para un viaje urbano",
  tooFarText: (km, max) =>
    `Este viaje es de ${km} km. Las apps de viajes rara vez aceptan trayectos de más de ${max} km, así que no hay una estimación razonable.`,
  footer: "Comparación independiente. No está afiliada a Uber, Cabify, DiDi ni 99.",
  mapLabel: "Mapa del viaje",
  comparisonLabel: "Comparación de tarifas",
  clear: (label) => `Borrar ${label.toLowerCase()}`,
  useMyLocation: "Usar mi ubicación",
  locationUnsupported: "Tu navegador no puede compartir la ubicación. Escribe una dirección.",
  noAddress: "No se encontró una dirección aquí. Escribe una.",
  addressLookupFailed: "No se pudo buscar tu dirección. Escribe una.",
  locationRefused: "Se rechazó el acceso a la ubicación. Escribe una dirección.",
  suggestions: (label) => `Sugerencias de ${label.toLowerCase()}`,
  searching: "Buscando…",
  searchError: "La búsqueda de direcciones no responde. Inténtalo de nuevo en un momento.",
  nothingFound: "No se encontró nada. Prueba añadiendo el nombre de la ciudad.",
  notCovered: "No cubierto",
  basis: {
    published: "Basado en tarifas publicadas",
    compared: "Basado en comparaciones de precios",
    rough: "Estimación aproximada",
  },
  uberLink: "Abrir este viaje en Uber",
  cabifyLink: "Ir a Cabify",
  didiLink: "Ir a DiDi",
  ninetyNineLink: "Ir a 99",
  tooCloseTitle: "Demasiado parejo para elegir",
  tooCloseText: (names, count) =>
    `${names} deberían costar casi lo mismo. Revisa ${count > 2 ? "todas" : "ambas"} antes de reservar.`,
  mayBeCheapest: (name) => `${name} podría ser la más barata`,
  looksCheapest: (name) => `${name} parece la más barata`,
  unsureText: (saving, last) =>
    `Aproximadamente ${saving} menos que ${last}, pero los datos de precios locales son limitados. Revisa ambas.`,
  sureText: (saving, last) => `Aproximadamente ${saving} menos que ${last} para este viaje.`,
  tripStats: (km, minutes) => `${km} km, unos ${minutes} min`,
  likely: "Probablemente entre",
  to: "y",
  whyPrice: "Por qué este precio",
  missingNotOperating: (name, country) => `${name} no opera en ${country}.`,
  missingNotListed: (name) => `${name} no muestra esta zona de origen.`,
  estimateNote:
    "Estimaciones para el auto estándar, antes de peajes, tarifas de aeropuerto y códigos promocionales. Es posible que las ciudades pequeñas no tengan todas las apps.",
  countriesTitle: (count) => `${count} países donde puedes elegir`,
  countriesText:
    "Solo se incluyen países donde al menos dos de las tres empresas ofrecen viajes. En los demás no hay nada que comparar.",
  howEstimate: "Cómo funciona la estimación",
  howEstimate1:
    "Cada tarifa suma un precio inicial, la distancia y el tiempo de conducción, usando tarifas locales de cada app. La hora pico aumenta tanto el tiempo como el precio.",
  howEstimate2:
    "Cabify publica sus tarifas por ciudad. Uber publica precios promedio para aeropuertos y ciudades. DiDi no publica ninguna, así que sus tarifas provienen de comparaciones de precios que otras personas han hecho contra Uber.",
  howEstimate3: (checked) =>
    `Nada de esto es una cotización en vivo. Las apps fijan el precio final cuando pides el viaje, así que abre las dos primeras antes de reservar. Las tarifas se revisaron el ${checked}.`,
  howEstimate4:
    "Las direcciones que escribes se envían a servicios de búsqueda y rutas basados en OpenStreetMap para encontrar el trayecto. No se guardan aquí.",
  coverageCaption: "Apps disponibles en cada país",
  country: "País",
  yes: "Sí",
  no: "No",
  as: "como",
};

export const COPY: Record<Language, Copy> = { en, es };

const COUNTRY_NAMES_ES: Record<string, string> = {
  AR: "Argentina",
  AU: "Australia",
  BR: "Brasil",
  CL: "Chile",
  CO: "Colombia",
  CR: "Costa Rica",
  DO: "República Dominicana",
  EC: "Ecuador",
  EG: "Egipto",
  JP: "Japón",
  MX: "México",
  NZ: "Nueva Zelanda",
  PA: "Panamá",
  PE: "Perú",
  ES: "España",
  UY: "Uruguay",
};

export function countryName(country: { code: string; name: string }, language: Language): string {
  return language === "es" ? (COUNTRY_NAMES_ES[country.code] ?? country.name) : country.name;
}

const WHY_ES: Record<string, string> = {
  "Fitted to the average UberX prices Uber publishes.":
    "Ajustado a los precios promedio de UberX que publica Uber.",
  "No local price check was found. This assumes DiDi is 10% below Uber, the middle of what riders report elsewhere.":
    "No se encontró una comparación de precios local. Se asume que DiDi es un 10% más barata que Uber, el punto medio de lo que reportan pasajeros en otros lugares.",
  "Australian comparisons put DiDi 15 to 25% below Uber. This uses 15%.":
    "Las comparaciones en Australia sitúan a DiDi entre un 15% y un 25% por debajo de Uber. Aquí se usa un 15%.",
  "Price checks only cover Buenos Aires, where DiDi is slightly cheaper on short trips.":
    "Las comparaciones de precios solo cubren Buenos Aires, donde DiDi es un poco más barata en viajes cortos.",
  "Fitted to real DiDi and Uber quotes for the same trips this month: DiDi tends to win short trips, Uber long ones.":
    "Ajustado a cotizaciones reales de DiDi y Uber para los mismos viajes este mes: DiDi suele ganar en trayectos cortos y Uber en los largos.",
  "99 is DiDi's app in Brazil. Published comparisons put 99Pop roughly 12 to 25% below UberX.":
    "99 es la app de DiDi en Brasil. Las comparaciones publicadas sitúan a 99Pop aproximadamente entre un 12% y un 25% por debajo de UberX.",
  "Airport trips are reported about 13% cheaper on DiDi than on Uber.":
    "Se reporta que los viajes al aeropuerto son aproximadamente un 13% más baratos en DiDi que en Uber.",
  "Bogotá checks are mixed: DiDi is lowest on some routes and up to 30% higher on others.":
    "Las comparaciones en Bogotá son mixtas: DiDi es la más barata en algunas rutas y hasta un 30% más cara en otras.",
  "Cabify only publishes very wide fare ranges in Colombia, so this follows same-day Bogotá price checks, where it was slightly below Uber.":
    "Cabify solo publica rangos de tarifas muy amplios en Colombia, así que se usan comparaciones de precios hechas el mismo día en Bogotá, donde estaba ligeramente por debajo de Uber.",
  "Uber's stated base, per km and per minute fares, raised 25% to match 2026 airport prices.":
    "La tarifa base, por km y por minuto declaradas por Uber, aumentadas un 25% para igualar los precios de aeropuerto de 2026.",
  "In 20 same-route rides on each app, DiDi averaged 27% less. The test is from 2020.":
    "En 20 viajes por la misma ruta en cada app, DiDi costó en promedio un 27% menos. La prueba es de 2020.",
  "Fitted to typical 2026 Uber prices reported for city and airport trips.":
    "Ajustado a precios típicos de Uber en 2026 reportados para viajes urbanos y al aeropuerto.",
  "Reported as comparable to Uber, with no measured price check found.":
    "Se reporta como comparable a Uber, pero no se encontró una comparación de precios medida.",
  "Uber's reported base fare, with distance and time fitted to usual trip prices.":
    "La tarifa base reportada de Uber, con distancia y tiempo ajustados a los precios habituales de los viajes.",
  "Fitted to the average UberX price from Cairo airport.":
    "Ajustado al precio promedio de UberX desde el aeropuerto de El Cairo.",
  "Tokyo's official taxi fare, a typical ¥300 pickup fee and Uber's ¥100 app fee.":
    "La tarifa oficial de taxi de Tokio, una tarifa típica de ¥300 por recogida y el cargo de ¥100 de la app de Uber.",
  "Tokyo's official taxi fare and a typical ¥300 pickup fee. DiDi charges no app fee.":
    "La tarifa oficial de taxi de Tokio y una tarifa típica de ¥300 por recogida. DiDi no cobra cargo por usar la app.",
  "Mexico City checks put DiDi 10 to 27% below Uber on the same trips.":
    "Las comparaciones en Ciudad de México sitúan a DiDi entre un 10% y un 27% por debajo de Uber en los mismos viajes.",
  "Listed UberX base, per km and per minute fares for Panama City.":
    "Tarifas base, por km y por minuto de UberX publicadas para Ciudad de Panamá.",
  "Uber publishes no averages for Peru. Guides describe Cabify as a little above Uber.":
    "Uber no publica promedios para Perú. Las guías describen a Cabify como un poco más cara que Uber.",
  "DiDi fares start at S/ 5 and are usually 10 to 20% below Uber.":
    "Las tarifas de DiDi empiezan en S/ 5 y suelen estar entre un 10% y un 20% por debajo de Uber.",
  "Reported UberX per km, per minute and minimum fares for Spain.":
    "Tarifas de UberX por km, por minuto y mínima reportadas para España.",
  "Uber publishes no averages for Uruguay. This is fitted to a small number of reported 2026 prices.":
    "Uber no publica promedios para Uruguay. Esto se ajustó a una cantidad pequeña de precios reportados en 2026.",
};

export function translateWhy(text: string, language: Language): string {
  if (language === "en") return text;
  const exact = WHY_ES[text];
  if (exact) return exact;
  const raised = text.match(
    /^Cabify's published "from" fare, raised (\d+)% to match what riders usually pay\.$/,
  );
  if (raised?.[1]) {
    return `Tarifa "desde" publicada por Cabify, aumentada un ${raised[1]}% para aproximarse a lo que suelen pagar los pasajeros.`;
  }
  if (text === "Cabify's published fare for this city.") {
    return "Tarifa publicada por Cabify para esta ciudad.";
  }
  if (
    text ===
    "Cabify serves this city but its fare table could not be read, so this uses a similar city."
  ) {
    return "Cabify opera en esta ciudad, pero no se pudo leer su tabla de tarifas, así que se usa una ciudad similar.";
  }
  return text;
}

const SOURCE_ES: Record<string, string> = {
  "Cabify city fare table": "Tabla de tarifas de Cabify por ciudad",
  "Cabify fare tables": "Tablas de tarifas de Cabify",
  "Taxifly index, 686 Buenos Aires price checks":
    "Índice Taxifly, 686 comprobaciones de precios en Buenos Aires",
  "La República, Bogotá app price check": "La República, comparación de precios de apps en Bogotá",
  "DiDi service information": "Información del servicio de DiDi",
  "New Life in Aus, DiDi and Uber compared": "New Life in Aus, comparación entre DiDi y Uber",
  "Jornal Cruzeiro, same-trip comparison": "Jornal Cruzeiro, comparación del mismo viaje",
  "Expat.cl transport apps guide": "Guía de apps de transporte de Expat.cl",
  "El Financiero, UberX airport price": "El Financiero, precio de UberX al aeropuerto",
  "AmeliaRueda.com, 20-ride test": "AmeliaRueda.com, prueba de 20 viajes",
  "DR Revealed, 2026 Uber prices": "DR Revealed, precios de Uber en 2026",
  "DR Revealed, ride app guide": "DR Revealed, guía de apps de viajes",
  "Diario Extra, how fares are set": "Diario Extra, cómo se calculan las tarifas",
  "Airport Transfers Now, UberX average from CAI":
    "Airport Transfers Now, promedio de UberX desde CAI",
  "Safe travel Japan, 2026 taxi fares": "Safe travel Japan, tarifas de taxi de 2026",
  "DiDi Japan fare guide": "Guía de tarifas de DiDi Japón",
  "Uno TV, airport fare comparison": "Uno TV, comparación de tarifas al aeropuerto",
  "TaxiFareFinder, Uber Panama City": "TaxiFareFinder, Uber en Ciudad de Panamá",
  "The Only Peru Guide, ride apps": "The Only Peru Guide, apps de viajes",
  "Bushop, Peru taxi apps compared": "Bushop, comparación de apps de taxi en Perú",
  "Startups Españolas, Cabify and Uber 2026": "Startups Españolas, Cabify y Uber 2026",
  "Sol del Este, Uber fares 2026": "Sol del Este, tarifas de Uber en 2026",
};

export function translateSource(label: string, language: Language): string {
  if (language === "en") return label;
  const exact = SOURCE_ES[label];
  if (exact) return exact;
  const airport = label.match(/^Uber average prices, ([A-Z0-9]+) airport$/);
  if (airport?.[1]) return `Precios medios de Uber, aeropuerto ${airport[1]}`;
  const prefix = "Uber average prices, ";
  if (label.startsWith(prefix)) return `Precios medios de Uber, ${label.slice(prefix.length)}`;
  return label;
}

const NOTE_ES: Record<string, string> = {
  "Both apps mostly call regular taxis here, so the meter is the same and only app fees differ. Fares rise 20% from 22:00 to 05:00.":
    "Aquí ambas apps suelen llamar taxis normales, así que el taxímetro es el mismo y solo cambian los cargos de la app. Las tarifas suben un 20% de 22:00 a 05:00.",
};

export function translateNote(note: string, language: Language): string {
  return language === "es" ? (NOTE_ES[note] ?? note) : note;
}
