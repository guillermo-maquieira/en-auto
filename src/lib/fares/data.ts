/**
 * Fare rates per country and city, in local currency. Checked 30 Dec 2026.
 *
 * - Cabify publishes a rate table per city. It is a "from" price, so `adjust` lifts it to
 *   what side-by-side checks show riders really pay.
 * - Uber publishes average UberX price, distance and time per airport and average prices
 *   per city. Uber rates here are fitted to those averages where they exist.
 * - DiDi publishes no rates. Its rates come from side-by-side price checks with Uber.
 */
export const RATES_CHECKED = "30 December 2026";
export const RATES_CHECKED_ES = "30 de diciembre de 2026";

export type AppId = "uber" | "cabify" | "didi";
/** published: company figures. compared: side-by-side checks. rough: thin or indirect evidence. */
export type Basis = "published" | "compared" | "rough";

export interface Rate {
  base: number;
  perKm: number;
  perMin: number;
  min: number;
  /** Different price per km beyond a distance. */
  far?: { from: number; perKm: number };
  /** Multiplier from published "from" price to typical price. */
  adjust?: number;
}

export interface Tariff {
  rate: Rate;
  basis: Basis;
  why: string;
  source: { label: string; url: string };
}

export interface City {
  name: string;
  lat: number;
  lon: number;
  radiusKm: number;
  uber?: Tariff;
  cabify?: Tariff;
  didi?: Tariff;
}

export interface Country {
  code: string;
  name: string;
  /** Representative IANA timezone used by the live demand calculator. */
  timeZone: string;
  currency: string;
  center: [number, number];
  /** Typical city driving time compared with an empty road. */
  traffic: number;
  uber: Tariff;
  didi?: Tariff;
  /** Cabify only serves the listed cities. */
  cities: City[];
  didiBrand?: string;
  note?: string;
}

const scale = (r: Rate, f: number): Rate => ({
  ...r,
  base: r.base * f,
  perKm: r.perKm * f,
  perMin: r.perMin * f,
  min: r.min * f,
  ...(r.far ? { far: { from: r.far.from, perKm: r.far.perKm * f } } : {}),
});

const uberAirport = (iata: string) => ({
  label: `Uber average prices, ${iata.toUpperCase()} airport`,
  url: `https://www.uber.com/global/en/r/airports/${iata}/`,
});
const uberCity = (label: string, slug: string) => ({
  label: `Uber average prices, ${label}`,
  url: `https://www.uber.com/global/en/r/cities/${slug}/`,
});
const cabifySource = (cc: string, slug?: string) => ({
  label: slug ? "Cabify city fare table" : "Cabify fare tables",
  url: `https://cabify.com/${cc}/tarifas${slug ? `/${slug}` : ""}`,
});

const uberFitted = (rate: Rate, source: Tariff["source"]): Tariff => ({
  rate,
  basis: "published",
  why: "Fitted to the average UberX prices Uber publishes.",
  source,
});

type CabifyRow = [
  name: string,
  lat: number,
  lon: number,
  slug: string | null,
  base: number,
  perKm: number,
  perMin: number,
  min: number,
  extra?: { far?: Rate["far"]; adjust?: number; radiusKm?: number },
];

function cabifyCities(cc: string, adjust: number, rows: CabifyRow[]): City[] {
  return rows.map(([name, lat, lon, slug, base, perKm, perMin, min, extra]) => {
    const a = extra?.adjust ?? adjust;
    return {
      name,
      lat,
      lon,
      radiusKm: extra?.radiusKm ?? 35,
      cabify: {
        rate: { base, perKm, perMin, min, adjust: a, ...(extra?.far ? { far: extra.far } : {}) },
        basis: slug ? "published" : "rough",
        why: slug
          ? a > 1
            ? `Cabify's published "from" fare, raised ${Math.round((a - 1) * 100)}% to match what riders usually pay.`
            : "Cabify's published fare for this city."
          : "Cabify serves this city but its fare table could not be read, so this uses a similar city.",
        source: cabifySource(cc, slug ?? undefined),
      },
    };
  });
}

/** Adds city-specific Uber or DiDi tariffs to a city that already has Cabify. */
function withTariffs(cities: City[], extra: Record<string, Pick<City, "uber" | "didi">>): City[] {
  return cities.map((c) => ({ ...c, ...(extra[c.name] ?? {}) }));
}

// --- Argentina -------------------------------------------------------------
const AR_UBER: Rate = { base: 2000, perKm: 450, perMin: 110, min: 3000 };
const AR_BA_UBER: Rate = { base: 2000, perKm: 800, perMin: 120, min: 3800 };
const TAXIFLY = {
  label: "Taxifly index, 686 Buenos Aires price checks",
  url: "https://taxifly.com.ar/compara/indice/",
};

// --- Chile, Colombia, Peru, Uruguay ---------------------------------------
const CL_UBER: Rate = { base: 2500, perKm: 320, perMin: 110, min: 2800 };
const CO_UBER: Rate = { base: 4000, perKm: 1300, perMin: 350, min: 7000 };
const LA_REPUBLICA = {
  label: "La República, Bogotá app price check",
  url: "https://www.larepublica.co/empresas/asi-se-han-comportado-las-tarifas-de-las-aplicaciones-de-movilidad-por-el-dia-sin-carro-4055562",
};
const PE_CABIFY: Rate = { base: 4.48, perKm: 1.14, perMin: 0.21, min: 7 };
const PE_UBER = scale(PE_CABIFY, 0.93);

// --- Uber and DiDi countries ----------------------------------------------
const MX_UBER: Rate = { base: 5, perKm: 9.5, perMin: 3, min: 35 };
const BR_UBER: Rate = { base: 3, perKm: 1.7, perMin: 0.65, min: 8 };
const CR_UBER: Rate = { base: 500, perKm: 300, perMin: 50, min: 900 };
const PA_UBER: Rate = { base: 1.85, perKm: 0.47, perMin: 0.21, min: 4.2 };
const EC_UBER: Rate = { base: 1.5, perKm: 0.35, perMin: 0.08, min: 2 };
const DO_UBER: Rate = { base: 60, perKm: 24, perMin: 6, min: 130 };
const AU_UBER: Rate = { base: 3.05, perKm: 1.45, perMin: 0.4, min: 9 };
const NZ_UBER: Rate = { base: 4, perKm: 1.55, perMin: 0.45, min: 9 };
const EG_UBER: Rate = { base: 25, perKm: 7.6, perMin: 1.35, min: 40 };
const AU_DIDI_FACTOR = 0.85;

const roughDidi = (uber: Rate): Tariff => ({
  rate: scale(uber, 0.9),
  basis: "rough",
  why: "No local price check was found. This assumes DiDi is 10% below Uber, the middle of what riders report elsewhere.",
  source: {
    label: "DiDi service information",
    url: "https://web.didiglobal.com/",
  },
});

const auCity = (
  name: string,
  lat: number,
  lon: number,
  iata: string,
  perKm: number,
  perMin: number,
): City => {
  const rate: Rate = { ...AU_UBER, perKm, perMin };
  return {
    name,
    lat,
    lon,
    radiusKm: 60,
    uber: uberFitted(rate, uberAirport(iata)),
    didi: auDidi(rate),
  };
};
function auDidi(rate: Rate): Tariff {
  return {
    rate: scale(rate, AU_DIDI_FACTOR),
    basis: "compared",
    why: "Australian comparisons put DiDi 15 to 25% below Uber. This uses 15%.",
    source: {
      label: "New Life in Aus, DiDi and Uber compared",
      url: "https://newlifeinaus.com.au/why-didi-cheaper-than-uber-in-australia/",
    },
  };
}

export const COUNTRIES: Country[] = [
  {
    code: "AR",
    timeZone: "America/Argentina/Buenos_Aires",
    name: "Argentina",
    currency: "ARS",
    center: [-34.6, -58.4],
    traffic: 1.5,
    uber: uberFitted(AR_UBER, uberAirport("cor")),
    didi: {
      rate: scale(AR_UBER, 0.95),
      basis: "rough",
      why: "Price checks only cover Buenos Aires, where DiDi is slightly cheaper on short trips.",
      source: TAXIFLY,
    },
    cities: withTariffs(
      cabifyCities("ar", 1.4, [
        [
          "Buenos Aires",
          -34.6,
          -58.42,
          "buenos-aires",
          1325,
          434,
          81,
          3569,
          { adjust: 1.7, radiusKm: 65 },
        ],
        ["Córdoba", -31.42, -64.18, "cordoba", 1048, 350, 67, 2450],
        ["Corrientes", -27.47, -58.83, "corrientes", 1132, 450, 66, 1977],
        ["Mar del Plata", -38.0, -57.55, "mar-del-plata", 1248, 443, 90, 2795],
        ["Mendoza", -32.89, -68.84, "mendoza", 1991, 365, 94, 3232],
        ["Tucumán", -26.82, -65.22, "tucuman", 833, 337, 51, 2076],
        ["Rosario", -32.95, -60.65, null, 1048, 350, 67, 2450],
        ["Santa Fe", -31.63, -60.7, null, 1048, 350, 67, 2450],
        ["Bariloche", -41.13, -71.31, null, 1248, 443, 90, 2795],
      ]),
      {
        "Buenos Aires": {
          uber: uberFitted(AR_BA_UBER, uberAirport("aep")),
          didi: {
            rate: { base: 200, perKm: 950, perMin: 110, min: 3500, far: { from: 20, perKm: 1250 } },
            basis: "compared",
            why: "Fitted to real DiDi and Uber quotes for the same trips this month: DiDi tends to win short trips, Uber long ones.",
            source: TAXIFLY,
          },
        },
        Mendoza: { uber: uberFitted(AR_UBER, uberAirport("mdz")) },
      },
    ),
  },
  {
    code: "AU",
    timeZone: "Australia/Sydney",
    name: "Australia",
    currency: "AUD",
    center: [-33.87, 151.2],
    traffic: 1.35,
    uber: uberFitted(AU_UBER, uberAirport("bne")),
    didi: auDidi(AU_UBER),
    cities: [
      auCity("Sydney", -33.87, 151.1, "syd", 1.67, 0.46),
      auCity("Melbourne", -37.81, 144.96, "mel", 1.4, 0.4),
      auCity("Perth", -31.95, 115.86, "per", 1.2, 0.4),
      auCity("Adelaide", -34.93, 138.6, "adl", 1.45, 0.45),
    ],
  },
  {
    code: "BR",
    timeZone: "America/Sao_Paulo",
    name: "Brazil",
    currency: "BRL",
    center: [-23.55, -46.63],
    traffic: 1.65,
    didiBrand: "99",
    uber: uberFitted(BR_UBER, uberAirport("gru")),
    didi: {
      rate: scale(BR_UBER, 0.87),
      basis: "compared",
      why: "99 is DiDi's app in Brazil. Published comparisons put 99Pop roughly 12 to 25% below UberX.",
      source: {
        label: "Jornal Cruzeiro, same-trip comparison",
        url: "https://www.jornalcruzeiro.com.br/sorocaba/noticias/2025/07/750036-corridas-por-aplicativo-apresentam-diferenca-de-valores-de-ate-45.html",
      },
    },
    cities: [],
  },
  {
    code: "CL",
    timeZone: "America/Santiago",
    name: "Chile",
    currency: "CLP",
    center: [-33.45, -70.66],
    traffic: 1.5,
    uber: uberFitted(CL_UBER, uberCity("Santiago", "santiago-rm-cl")),
    didi: {
      rate: scale(CL_UBER, 0.87),
      basis: "compared",
      why: "Airport trips are reported about 13% cheaper on DiDi than on Uber.",
      source: {
        label: "Expat.cl transport apps guide",
        url: "https://www.expat.cl/es/transporte/apps-de-transporte/",
      },
    },
    cities: cabifyCities("cl", 1.1, [
      [
        "Santiago",
        -33.45,
        -70.66,
        "santiago",
        550,
        440,
        85,
        1450,
        { far: { from: 40, perKm: 480 }, radiusKm: 45 },
      ],
      [
        "Valparaíso",
        -33.04,
        -71.6,
        "valparaiso",
        724,
        320,
        95,
        1500,
        { far: { from: 50, perKm: 1110 } },
      ],
      [
        "Concepción",
        -36.82,
        -73.05,
        "concepcion",
        402,
        245,
        81,
        1411,
        { far: { from: 50, perKm: 1040 } },
      ],
      ["Iquique", -20.23, -70.14, "iquique", 450, 200, 80, 961, { far: { from: 13, perKm: 300 } }],
      ["Calama", -22.46, -68.93, null, 450, 200, 80, 961],
    ]),
  },
  {
    code: "CO",
    timeZone: "America/Bogota",
    name: "Colombia",
    currency: "COP",
    center: [4.65, -74.1],
    traffic: 1.8,
    uber: uberFitted(CO_UBER, uberCity("Medellín", "medellin-antioquia-co")),
    didi: {
      rate: scale(CO_UBER, 1.05),
      basis: "compared",
      why: "Bogotá checks are mixed: DiDi is lowest on some routes and up to 30% higher on others.",
      source: LA_REPUBLICA,
    },
    cities: (
      [
        ["Bogotá", 4.65, -74.1, 40],
        ["Medellín", 6.24, -75.58, 35],
        ["Cali", 3.44, -76.52, 30],
        ["Barranquilla", 10.98, -74.8, 30],
        ["Cartagena", 10.4, -75.5, 30],
        ["Bucaramanga", 7.12, -73.12, 30],
      ] as const
    ).map(([name, lat, lon, radiusKm]) => ({
      name,
      lat,
      lon,
      radiusKm,
      cabify: {
        rate: scale(CO_UBER, 0.92),
        basis: name === "Bogotá" ? "compared" : "rough",
        why: "Cabify only publishes very wide fare ranges in Colombia, so this follows same-day Bogotá price checks, where it was slightly below Uber.",
        source: LA_REPUBLICA,
      } satisfies Tariff,
    })),
  },
  {
    code: "CR",
    timeZone: "America/Costa_Rica",
    name: "Costa Rica",
    currency: "CRC",
    center: [9.93, -84.08],
    traffic: 1.6,
    uber: {
      rate: CR_UBER,
      basis: "compared",
      why: "Uber's stated base, per km and per minute fares, raised 25% to match 2026 airport prices.",
      source: {
        label: "El Financiero, UberX airport price",
        url: "https://www.elfinancierocr.com/negocios/uber-ya-le-permite-pedir-un-taxi-naranja-en-el/NZHDVCFOB5CPVMS7DFWVMWB3VY/story/",
      },
    },
    didi: {
      rate: scale(CR_UBER, 0.73),
      basis: "compared",
      why: "In 20 same-route rides on each app, DiDi averaged 27% less. The test is from 2020.",
      source: {
        label: "AmeliaRueda.com, 20-ride test",
        url: "https://ameliarueda.com/nota/viajes-didi-uber-mas-baratos-monitoreo-sondeo-noticias-costa-rica-movilidad",
      },
    },
    cities: [],
  },
  {
    code: "DO",
    timeZone: "America/Santo_Domingo",
    name: "Dominican Republic",
    currency: "DOP",
    center: [18.48, -69.93],
    traffic: 1.7,
    uber: {
      rate: DO_UBER,
      basis: "compared",
      why: "Fitted to typical 2026 Uber prices reported for city and airport trips.",
      source: {
        label: "DR Revealed, 2026 Uber prices",
        url: "https://drrevealed.com/blog/safety-tips/uber-taxi-guide-for-the-dominican-republic-2026-prices-safety-tips",
      },
    },
    didi: {
      rate: DO_UBER,
      basis: "rough",
      why: "Reported as comparable to Uber, with no measured price check found.",
      source: {
        label: "DR Revealed, ride app guide",
        url: "https://drrevealed.com/blog/safety-tips/uber-taxi-guide-for-the-dominican-republic-2026-prices-safety-tips",
      },
    },
    cities: [],
  },
  {
    code: "EC",
    timeZone: "America/Guayaquil",
    name: "Ecuador",
    currency: "USD",
    center: [-0.18, -78.47],
    traffic: 1.5,
    uber: {
      rate: EC_UBER,
      basis: "compared",
      why: "Uber's reported base fare, with distance and time fitted to usual trip prices.",
      source: {
        label: "Diario Extra, how fares are set",
        url: "https://www.extra.ec/noticia/ecuador/calcula-tarifa-uber-didi-e-indrive-ecuador-171876.html",
      },
    },
    didi: { ...roughDidi(EC_UBER), rate: { ...scale(EC_UBER, 0.9), min: 1.5 } },
    cities: [],
  },
  {
    code: "EG",
    timeZone: "Africa/Cairo",
    name: "Egypt",
    currency: "EGP",
    center: [30.04, 31.24],
    traffic: 1.6,
    uber: {
      rate: EG_UBER,
      basis: "compared",
      why: "Fitted to the average UberX price from Cairo airport.",
      source: {
        label: "Airport Transfers Now, UberX average from CAI",
        url: "https://airporttransfersnow.com/compare/cairo-airport-taxi-by-terminal/",
      },
    },
    didi: roughDidi(EG_UBER),
    cities: [],
  },
  {
    code: "JP",
    timeZone: "Asia/Tokyo",
    name: "Japan",
    currency: "JPY",
    center: [35.68, 139.76],
    traffic: 1.5,
    note: "Both apps mostly call regular taxis here, so the meter is the same and only app fees differ. Fares rise 20% from 22:00 to 05:00.",
    uber: {
      rate: { base: 469, perKm: 431, perMin: 20, min: 900 },
      basis: "published",
      why: "Tokyo's official taxi fare, a typical ¥300 pickup fee and Uber's ¥100 app fee.",
      source: {
        label: "Safe travel Japan, 2026 taxi fares",
        url: "https://travelsafejapan.com/articles/uber-in-japan",
      },
    },
    didi: {
      rate: { base: 369, perKm: 431, perMin: 20, min: 800 },
      basis: "published",
      why: "Tokyo's official taxi fare and a typical ¥300 pickup fee. DiDi charges no app fee.",
      source: { label: "DiDi Japan fare guide", url: "https://ddtaksi.com/jp/fares/" },
    },
    cities: [],
  },
  {
    code: "MX",
    timeZone: "America/Mexico_City",
    name: "Mexico",
    currency: "MXN",
    center: [19.41, -99.16],
    traffic: 1.8,
    uber: uberFitted(MX_UBER, uberAirport("mex")),
    didi: {
      rate: scale(MX_UBER, 0.8),
      basis: "compared",
      why: "Mexico City checks put DiDi 10 to 27% below Uber on the same trips.",
      source: {
        label: "Uno TV, airport fare comparison",
        url: "https://www.unotv.com/nacional/aicm-despliega-operativo-contra-uber-didi-revive-debate-tarifas-de-taxis-aeropuerto/",
      },
    },
    cities: [],
  },
  {
    code: "NZ",
    timeZone: "Pacific/Auckland",
    name: "New Zealand",
    currency: "NZD",
    center: [-36.85, 174.76],
    traffic: 1.25,
    uber: uberFitted(NZ_UBER, uberCity("Auckland", "auckland-auk-nz")),
    didi: roughDidi(NZ_UBER),
    cities: [],
  },
  {
    code: "PA",
    timeZone: "America/Panama",
    name: "Panama",
    currency: "USD",
    center: [8.98, -79.52],
    traffic: 1.5,
    uber: {
      rate: PA_UBER,
      basis: "compared",
      why: "Listed UberX base, per km and per minute fares for Panama City.",
      source: {
        label: "TaxiFareFinder, Uber Panama City",
        url: "https://www.taxifarefinder.com/main.php?city=Uber-Panama-City-Panama",
      },
    },
    didi: roughDidi(PA_UBER),
    cities: [],
  },
  {
    code: "PE",
    timeZone: "America/Lima",
    name: "Peru",
    currency: "PEN",
    center: [-12.09, -77.04],
    traffic: 1.9,
    uber: {
      rate: PE_UBER,
      basis: "rough",
      why: "Uber publishes no averages for Peru. Guides describe Cabify as a little above Uber.",
      source: {
        label: "The Only Peru Guide, ride apps",
        url: "https://www.theonlyperuguide.com/research/is-there-uber-in-peru-what-works-in-lima-cusco-and-arequipa-uber-indrive-cabify-and-what/",
      },
    },
    didi: {
      rate: { ...scale(PE_UBER, 0.85), min: 5 },
      basis: "compared",
      why: "DiDi fares start at S/ 5 and are usually 10 to 20% below Uber.",
      source: {
        label: "Bushop, Peru taxi apps compared",
        url: "https://bushop.com/peru/guides/taxi-apps-in-peru-compared-indrive-didi-cabify-uber-what-works-where/",
      },
    },
    cities: cabifyCities("pe", 1, [
      ["Lima", -12.09, -77.04, "lima", 4.48, 1.14, 0.21, 7, { radiusKm: 40 }],
      ["Arequipa", -16.4, -71.54, "arequipa", 4.48, 1.14, 0.21, 7],
      ["Trujillo", -8.11, -79.03, "trujillo", 4, 0.4, 0.12, 4],
      ["Piura", -5.19, -80.63, "piura", 5, 0.46, 0.12, 5],
    ]),
  },
  {
    code: "ES",
    timeZone: "Europe/Madrid",
    name: "Spain",
    currency: "EUR",
    center: [40.42, -3.7],
    traffic: 1.15,
    uber: {
      rate: { base: 2.4, perKm: 1.2, perMin: 0.2, min: 5.5 },
      basis: "compared",
      why: "Reported UberX per km, per minute and minimum fares for Spain.",
      source: {
        label: "Startups Españolas, Cabify and Uber 2026",
        url: "https://startups-espanolas.es/cabify-vs-uber-en-espana-2026-precios-disponibilidad/",
      },
    },
    // Cabify Spain adds a 5% safety fee, included in `adjust`.
    cities: withTariffs(
      cabifyCities("es", 1.31, [
        ["Madrid", 40.42, -3.7, "madrid", 1.25, 0.76, 0.12, 4.33, { adjust: 1.42, radiusKm: 45 }],
        ["Barcelona", 41.39, 2.16, "barcelona", 0.8, 0.98, 0.27, 6.5, { radiusKm: 40 }],
        ["Valencia", 39.47, -0.38, "valencia", 0, 1.03, 0.26, 4.33],
        ["Seville", 37.39, -5.98, "sevilla", 0, 0.57, 0.27, 4.33],
        ["Málaga", 36.72, -4.42, "malaga", 0, 0.75, 0.3, 4.33, { radiusKm: 25 }],
        ["Marbella", 36.51, -4.88, "marbella", 0, 1.3, 0.26, 5.29, { radiusKm: 25 }],
        ["Bilbao", 43.26, -2.93, "bilbao", 0, 0.95, 0.37, 6.5],
        ["Alicante", 38.35, -0.48, "alicante", 0, 0.93, 0.21, 4.33],
        ["Zaragoza", 41.65, -0.89, "zaragoza", 0, 0.96, 0.3, 4.33],
        ["A Coruña", 43.36, -8.41, "a-coruna", 0, 1.14, 0.3, 4.33],
        ["Santander", 43.46, -3.8, "santander", 0, 1.1, 0.3, 4.33],
        ["Jerez", 36.69, -6.13, "jerez", 0, 0.97, 0.39, 4.92],
        ["Murcia", 37.99, -1.13, null, 0, 0.93, 0.21, 4.33],
      ]),
      {
        Madrid: {
          uber: uberFitted({ base: 2.4, perKm: 0.99, perMin: 0.21, min: 5.5 }, uberAirport("mad")),
        },
        Barcelona: {
          uber: uberFitted({ base: 2.4, perKm: 1.33, perMin: 0.27, min: 5.5 }, uberAirport("bcn")),
        },
      },
    ),
  },
  {
    code: "UY",
    timeZone: "America/Montevideo",
    name: "Uruguay",
    currency: "UYU",
    center: [-34.9, -56.16],
    traffic: 1.3,
    uber: {
      rate: { base: 70, perKm: 20, perMin: 5.5, min: 170 },
      basis: "rough",
      why: "Uber publishes no averages for Uruguay. This is fitted to a small number of reported 2026 prices.",
      source: {
        label: "Sol del Este, Uber fares 2026",
        url: "https://soldeleste.uy/2026/08/12/uber-canelones/",
      },
    },
    // Cabify Uruguay adds a 4.5% fee and a mobility levy per km, both included below.
    cities: cabifyCities("uy", 1, [
      ["Montevideo", -34.88, -56.14, "montevideo", 89.9, 23.6, 6.7, 198, { radiusKm: 35 }],
      ["Maldonado and Punta del Este", -34.92, -54.95, "maldonado", 93, 37.1, 9.4, 214],
    ]),
  },
];

export const getCountry = (code: string): Country | undefined =>
  COUNTRIES.find((c) => c.code === code.toUpperCase());

export const appsIn = (c: Country): AppId[] => [
  "uber",
  ...(c.cities.some((x) => x.cabify) ? (["cabify"] as const) : []),
  ...(c.didi ? (["didi"] as const) : []),
];
