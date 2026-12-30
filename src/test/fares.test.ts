import { describe, expect, it } from "vitest";
import { appsIn, COUNTRIES, getCountry, type Country } from "@/lib/fares/data";
import { compareFares, liveDemandAt, rideCost } from "@/lib/fares/estimate";

const country = (code: string): Country => {
  const c = getCountry(code);
  if (!c) throw new Error(`missing ${code}`);
  return c;
};
/** Prices a trip whose real driving time is known. */
const trip = (code: string, lat: number, lon: number, km: number, minutes: number) => {
  const c = country(code);
  return compareFares(c, { lat, lon }, km, minutes / c.traffic, "normal");
};

describe("coverage", () => {
  it("only includes countries where at least two of the three apps operate", () => {
    for (const c of COUNTRIES) expect(appsIn(c).length, c.name).toBeGreaterThanOrEqual(2);
  });

  it("says so when an app does not operate at the pickup", () => {
    const mx = trip("MX", 19.41, -99.16, 10, 25);
    expect(mx.missing.map((m) => m.app)).toEqual(["cabify"]);
    const es = trip("ES", 40.42, -3.7, 10, 25);
    expect(es.missing.map((m) => m.app)).toEqual(["didi"]);
  });
});

describe("cheapest option", () => {
  it("lists the cheapest app first in every country", () => {
    for (const c of COUNTRIES) {
      const { estimates } = compareFares(
        c,
        { lat: c.center[0], lon: c.center[1] },
        9,
        15,
        "normal",
      );
      const prices = estimates.map((e) => e.price);
      expect(prices.length, c.name).toBeGreaterThanOrEqual(2);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    }
  });

  it("does not name a winner when prices are nearly equal", () => {
    expect(trip("DO", 18.48, -69.93, 8, 20).tooClose).toBe(true);
    expect(trip("MX", 19.41, -99.16, 8, 20).tooClose).toBe(false);
  });

  it("never goes below the minimum fare", () => {
    expect(rideCost({ base: 1, perKm: 1, perMin: 1, min: 35 }, 1, 2)).toBe(35);
  });
});

describe("Uber estimates match the averages Uber publishes", () => {
  // code, pickup, km, minutes, average price; read from uber.com airport pages on 30 Dec 2026
  const published: [string, number, number, number, number, number][] = [
    ["AR", -34.6, -58.4, 8, 22, 10334],
    ["AR", -34.6, -58.4, 32, 43, 30497],
    ["AR", -31.42, -64.18, 14, 22, 10667],
    ["ES", 40.42, -3.7, 16, 21, 22],
    ["ES", 41.39, 2.16, 17, 25, 30],
    ["MX", 19.41, -99.16, 12, 29, 201],
    ["MX", 20.67, -103.35, 22, 45, 347],
    ["BR", -23.55, -46.63, 30, 46, 92],
    ["BR", -22.91, -43.2, 12, 24, 39],
    ["AU", -33.87, 151.2, 14, 23, 43],
    ["AU", -37.81, 144.96, 27, 32, 56],
    ["AU", -31.95, 115.86, 20, 24, 37],
    ["JP", 35.66, 139.75, 17, 27, 8237],
  ];
  it.each(published)("%s %f,%f %i km", (code, lat, lon, km, minutes, average) => {
    const uber = trip(code, lat, lon, km, minutes).estimates.find((e) => e.app === "uber");
    expect(uber).toBeDefined();
    expect(Math.abs((uber?.price ?? 0) / average - 1)).toBeLessThan(0.2);
  });
});

describe("live demand", () => {
  it("calculates weekday rush hour using the pickup timezone", () => {
    const live = liveDemandAt(new Date("2026-12-30T12:00:00Z"), "America/Argentina/Buenos_Aires");
    expect(live.level).toBe("busy");
    expect(live.localTime).toBe("09:00");
  });
});
