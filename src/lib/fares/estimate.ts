import { appsIn, type AppId, type City, type Country, type Rate, type Tariff } from "./data";

export type Demand = "quiet" | "normal" | "busy";

/** Assumptions: how demand changes driving time and price, and how wide the range is. */
export const DEMAND: Record<
  Demand,
  { label: string; time: number; price: number; low: number; high: number }
> = {
  quiet: { label: "Quiet", time: 0.8, price: 0.95, low: 0.9, high: 1.12 },
  normal: { label: "Normal", time: 1, price: 1, low: 0.88, high: 1.2 },
  busy: { label: "Rush hour or rain", time: 1.35, price: 1.25, low: 0.85, high: 1.45 },
};

/** Below this gap, estimates cannot honestly name a winner. */
export const CLOSE_CALL = 0.08;

export interface Estimate {
  app: AppId;
  name: string;
  price: number;
  low: number;
  high: number;
  tariff: Tariff;
}

export interface Comparison {
  estimates: Estimate[];
  missing: { app: AppId; name: string; reason: string }[];
  minutes: number;
  tooClose: boolean;
  /** Difference between the cheapest and the most expensive option. */
  saving: number;
}

export function rideCost(rate: Rate, km: number, minutes: number): number {
  const near = rate.far ? Math.min(km, rate.far.from) : km;
  const beyond = rate.far ? Math.max(0, km - rate.far.from) * rate.far.perKm : 0;
  const metered = rate.base + near * rate.perKm + beyond + minutes * rate.perMin;
  return Math.max(rate.min, metered * (rate.adjust ?? 1));
}

export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((bLat - aLat) * rad) / 2) ** 2 +
    Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(((bLon - aLon) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function cityAt(country: Country, lat: number, lon: number): City | undefined {
  return country.cities
    .map((city) => ({ city, d: distanceKm(lat, lon, city.lat, city.lon) }))
    .filter(({ city, d }) => d <= city.radiusKm)
    .sort((a, b) => a.d - b.d)[0]?.city;
}

export const appName = (app: AppId, country?: Country): string =>
  app === "uber" ? "Uber" : app === "cabify" ? "Cabify" : (country?.didiBrand ?? "DiDi");

export function compareFares(
  country: Country,
  pickup: { lat: number; lon: number },
  km: number,
  freeFlowMinutes: number,
  demand: Demand,
): Comparison {
  const level = DEMAND[demand];
  const minutes = freeFlowMinutes * country.traffic * level.time;
  const city = cityAt(country, pickup.lat, pickup.lon);
  const tariffs: Record<AppId, Tariff | undefined> = {
    uber: city?.uber ?? country.uber,
    cabify: city?.cabify,
    didi: city?.didi ?? country.didi,
  };

  const estimates: Estimate[] = [];
  const missing: Comparison["missing"] = [];
  const offered = appsIn(country);
  for (const app of ["uber", "cabify", "didi"] as const) {
    const name = appName(app, country);
    const tariff = tariffs[app];
    if (!tariff) {
      missing.push({
        app,
        name,
        reason: offered.includes(app)
          ? `${name} does not list this pickup area.`
          : `${name} does not operate in ${country.name}.`,
      });
      continue;
    }
    const price = rideCost(tariff.rate, km, minutes) * level.price;
    const extra = tariff.basis === "rough" ? 0.1 : 0;
    estimates.push({
      app,
      name,
      price,
      low: price * (level.low - extra),
      high: price * (level.high + extra),
      tariff,
    });
  }
  estimates.sort((a, b) => a.price - b.price);

  const first = estimates[0];
  const second = estimates[1];
  const last = estimates[estimates.length - 1];
  return {
    estimates,
    missing,
    minutes,
    tooClose: !!first && !!second && (second.price - first.price) / second.price < CLOSE_CALL,
    saving: first && last ? last.price - first.price : 0,
  };
}

/** Rounds to a precision an estimate deserves, then formats in local currency. */
export function formatFare(value: number, currency: string): string {
  const step = value >= 10000 ? 500 : value >= 1000 ? 50 : value >= 200 ? 5 : value >= 20 ? 1 : 0.5;
  const rounded = Math.round(value / step) * step;
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    currencyDisplay: "code",
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
  })
    .format(rounded)
    .replace(/\u00a0/g, " ");
}
