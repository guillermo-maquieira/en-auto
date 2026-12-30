import { appsIn, type AppId, type City, type Country, type Rate, type Tariff } from "./data";

export type Demand = "quiet" | "normal" | "busy";
export type DemandMode = Demand | "live";

export interface DemandProfile {
  time: number;
  price: number;
  low: number;
  high: number;
}

/** Assumptions: how demand changes driving time and price, and how wide the range is. */
export const DEMAND: Record<Demand, DemandProfile & { label: string }> = {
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
  demand: {
    mode: DemandMode;
    level: Demand;
    localTime: string;
    weekday: string;
  };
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

export interface LiveDemand {
  level: Demand;
  profile: DemandProfile;
  localTime: string;
  weekday: string;
}

/**
 * A transparent, time-based live estimate. The routing providers used by the app do not
 * expose traffic incidents, so this uses the pickup's local time and typical demand patterns.
 */
export function liveDemandAt(date: Date, timeZone?: string): LiveDemand {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  };
  if (timeZone) options.timeZone = timeZone;
  const parts = new Intl.DateTimeFormat("en-US", options).formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value;
  const hour = Number(value("hour") ?? "12");
  const minute = value("minute") ?? "00";
  const weekday = value("weekday") ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
  const weekend = day === 0 || day === 6;
  const weekdayRush = !weekend && ((hour >= 7 && hour < 10) || (hour >= 17 && hour < 20));
  const weekendNight = weekend && (hour >= 20 || hour < 2);
  const overnight = hour >= 1 && hour < 6 && !weekendNight;
  const level: Demand = weekdayRush || weekendNight ? "busy" : overnight ? "quiet" : "normal";
  const base = DEMAND[level];
  return {
    level,
    profile: { time: base.time, price: base.price, low: base.low, high: base.high },
    localTime: `${String(hour).padStart(2, "0")}:${minute}`,
    weekday,
  };
}

export function compareFares(
  country: Country,
  pickup: { lat: number; lon: number },
  km: number,
  freeFlowMinutes: number,
  demand: DemandMode,
  now: Date | null = null,
): Comparison {
  const live = demand === "live" && now ? liveDemandAt(now, country.timeZone) : undefined;
  const level = demand === "live" ? (live?.profile ?? DEMAND.normal) : DEMAND[demand];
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
    demand: {
      mode: demand,
      level: live?.level ?? (demand === "live" ? "normal" : demand),
      localTime: live?.localTime ?? "",
      weekday: live?.weekday ?? "",
    },
    minutes,
    tooClose: !!first && !!second && (second.price - first.price) / second.price < CLOSE_CALL,
    saving: first && last ? last.price - first.price : 0,
  };
}

/** Rounds to a precision an estimate deserves, then formats in local currency. */
export function formatFare(value: number, currency: string, locale = "en"): string {
  const step = value >= 10000 ? 500 : value >= 1000 ? 50 : value >= 200 ? 5 : value >= 20 ? 1 : 0.5;
  const rounded = Math.round(value / step) * step;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "code",
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
  })
    .format(rounded)
    .replace(/\u00a0/g, " ");
}
