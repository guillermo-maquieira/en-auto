import type { Language } from "@/lib/i18n";

export interface Place {
  lat: number;
  lon: number;
  name: string;
  detail: string;
  countryCode: string;
  nameEs?: string;
  detailEs?: string;
}

export interface DrivingRoute {
  km: number;
  /** Driving time on an empty road. */
  minutes: number;
  path: [number, number][];
}

const PHOTON = "https://photon.komoot.io";
const ROUTERS = [
  "https://router.project-osrm.org/route/v1/driving",
  "https://routing.openstreetmap.de/routed-car/route/v1/driving",
];

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    name?: string;
    housenumber?: string;
    street?: string;
    district?: string;
    city?: string;
    state?: string;
    country?: string;
    countrycode?: string;
  };
}

function toPlace(f: PhotonFeature): Place {
  const p = f.properties;
  const street = [p.street, p.housenumber].filter(Boolean).join(" ");
  const name = p.name || street || p.city || p.country || "Selected point";
  const parts = [street, p.district, p.city, p.state, p.country].filter(
    (x): x is string => !!x && x !== name,
  );
  return {
    lon: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
    name,
    detail: [...new Set(parts)].join(", "),
    countryCode: (p.countrycode ?? "").toUpperCase(),
  };
}

async function photon(path: string, signal?: AbortSignal): Promise<Place[]> {
  const res = await fetch(`${PHOTON}${path}`, signal ? { signal } : {});
  if (!res.ok) throw new Error(`Address search failed (${res.status})`);
  const data = (await res.json()) as { features?: PhotonFeature[] };
  const places = (data.features ?? []).map(toPlace);
  return places.filter(
    (p, i) => places.findIndex((q) => q.name === p.name && q.detail === p.detail) === i,
  );
}

export function searchPlaces(
  query: string,
  near?: Place | null,
  signal?: AbortSignal,
  language: Language = "en",
) {
  const params = new URLSearchParams({ q: query, limit: "6", lang: language });
  if (near) {
    params.set("lat", String(near.lat));
    params.set("lon", String(near.lon));
  }
  return photon(`/api/?${params}`, signal);
}

export async function placeAt(
  lat: number,
  lon: number,
  language: Language = "en",
): Promise<Place | null> {
  const [place] = await photon(`/reverse?lat=${lat}&lon=${lon}&lang=${language}`);
  return place ? { ...place, lat, lon } : null;
}

/** Returns null when no road connects the two points. */
export async function drivingRoute(
  from: Place,
  to: Place,
  signal?: AbortSignal,
): Promise<DrivingRoute | null> {
  const coords = `${from.lon},${from.lat};${to.lon},${to.lat}`;
  let failure: unknown;
  for (const router of ROUTERS) {
    try {
      const res = await fetch(
        `${router}/${coords}?overview=full&geometries=geojson`,
        signal ? { signal } : {},
      );
      const data = (await res.json()) as {
        code: string;
        routes?: {
          distance: number;
          duration: number;
          geometry: { coordinates: [number, number][] };
        }[];
      };
      if (data.code === "NoRoute" || data.code === "NoSegment") return null;
      const route = data.routes?.[0];
      if (!route) throw new Error(`Routing failed (${res.status})`);
      return {
        km: route.distance / 1000,
        minutes: route.duration / 60,
        path: route.geometry.coordinates.map(([lon, lat]) => [lat, lon]),
      };
    } catch (error) {
      if (signal?.aborted) throw error;
      failure = error;
    }
  }
  throw failure;
}

export const placeName = (place: Place, language: Language): string =>
  language === "es" ? (place.nameEs ?? place.name) : place.name;

export const placeDetail = (place: Place, language: Language): string =>
  language === "es" ? (place.detailEs ?? place.detail) : place.detail;
