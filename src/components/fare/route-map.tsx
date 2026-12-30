import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { COUNTRIES } from "@/lib/fares/data";
import { COPY, type Language } from "@/lib/i18n";
import { placeName, type Place } from "@/lib/places";

interface Props {
  from: Place | null;
  to: Place | null;
  path?: [number, number][] | undefined;
  language: Language;
}

const pin = (kind: "from" | "to") =>
  L.divIcon({ className: `map-pin map-pin-${kind}`, iconSize: [20, 20] });

export default function RouteMap({ from, to, path, language }: Props) {
  const node = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!node.current) return;
    const m = L.map(node.current, { zoomControl: false, minZoom: 2, worldCopyJump: true });
    L.control.zoom({ position: "bottomright" }).addTo(m);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      referrerPolicy: "strict-origin-when-cross-origin",
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(m);
    m.setView([5, 0], 2);
    map.current = m;
    layer.current = L.layerGroup().addTo(m);
    const observer = new ResizeObserver(() => m.invalidateSize());
    observer.observe(node.current);
    return () => {
      observer.disconnect();
      m.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const m = map.current;
    const g = layer.current;
    if (!m || !g) return;
    g.clearLayers();
    if (!from && !to) {
      for (const c of COUNTRIES)
        L.circleMarker(c.center, { radius: 7, className: "map-country" })
          .bindTooltip(c.name)
          .addTo(g);
      m.setView([5, -20], 2);
      return;
    }
    if (path && path.length > 1) {
      L.polyline(path, { className: "map-route-case", weight: 9 }).addTo(g);
      L.polyline(path, { className: "map-route", weight: 5 }).addTo(g);
    }
    const points: L.LatLngTuple[] = [];
    for (const [place, kind] of [
      [from, "from"],
      [to, "to"],
    ] as const) {
      if (!place) continue;
      points.push([place.lat, place.lon]);
      L.marker([place.lat, place.lon], {
        icon: pin(kind),
        alt: placeName(place, language),
        keyboard: false,
      })
        .bindTooltip(placeName(place, language))
        .addTo(g);
    }
    m.fitBounds(L.latLngBounds([...points, ...(path ?? [])]), { padding: [48, 48], maxZoom: 15 });
  }, [from, to, path, language]);

  return (
    <div ref={node} className="size-full" role="region" aria-label={COPY[language].mapLabel} />
  );
}
