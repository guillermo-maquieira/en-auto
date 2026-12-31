import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ArrowUpDown } from "lucide-react";
import { Coverage } from "@/components/fare/coverage";
import { FareResults } from "@/components/fare/fare-results";
import { PlaceField } from "@/components/fare/place-field";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { getCountry } from "@/lib/fares/data";
import { COPY, type Language } from "@/lib/i18n";
import { compareFares, type DemandMode } from "@/lib/fares/estimate";
import { drivingRoute, type Place } from "@/lib/places";

const RouteMap = lazy(() => import("@/components/fare/route-map"));

const title = COPY.en.metaTitle;
const description = COPY.en.metaDescription;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const place = (
  name: string,
  detail: string,
  countryCode: string,
  lat: number,
  lon: number,
  nameEs = name,
  detailEs = detail,
): Place => ({ name, detail, countryCode, lat, lon, nameEs, detailEs });

const EXAMPLES: { label: string; labelEs: string; from: Place; to: Place }[] = [
  {
    label: "Buenos Aires: Obelisco to Aeroparque",
    labelEs: "Buenos Aires: Obelisco a Aeroparque",
    from: place("Obelisco", "Buenos Aires, Argentina", "AR", -34.6037, -58.3816),
    to: place("Aeroparque Jorge Newbery", "Buenos Aires, Argentina", "AR", -34.5571, -58.4164),
  },
  {
    label: "Madrid: Puerta del Sol to Barajas",
    labelEs: "Madrid: Puerta del Sol a Barajas",
    from: place(
      "Puerta del Sol",
      "Madrid, Spain",
      "ES",
      40.4169,
      -3.7035,
      "Puerta del Sol",
      "Madrid, España",
    ),
    to: place(
      "Barajas Airport T4",
      "Madrid, Spain",
      "ES",
      40.4915,
      -3.5936,
      "Aeropuerto de Barajas T4",
      "Madrid, España",
    ),
  },
  {
    label: "Mexico City: Roma Norte to the airport",
    labelEs: "Ciudad de México: Roma Norte al aeropuerto",
    from: place(
      "Roma Norte",
      "Mexico City, Mexico",
      "MX",
      19.4195,
      -99.1625,
      "Roma Norte",
      "Ciudad de México, México",
    ),
    to: place(
      "Mexico City Airport T1",
      "Mexico City, Mexico",
      "MX",
      19.4361,
      -99.0826,
      "Aeropuerto de la Ciudad de México T1",
      "Ciudad de México, México",
    ),
  },
];

/** Beyond this, ride apps rarely accept a request, so an estimate would mislead. */
const MAX_KM = 200;
const DEMAND_OPTIONS: DemandMode[] = ["live", "quiet", "normal", "busy"];

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status">
      <h2 className="font-display text-4xl leading-none font-extrabold">{title}</h2>
      <p className="mt-2 max-w-[42ch] text-lg text-pretty">{children}</p>
    </div>
  );
}

function Index() {
  const [language, setLanguage] = useState<Language>("en");
  const [from, setFrom] = useState<Place | null>(null);
  const [to, setTo] = useState<Place | null>(null);
  const [demand, setDemand] = useState<DemandMode>("live");
  const [now, setNow] = useState<Date | null>(null);
  const t = COPY[language];

  useEffect(() => {
    const saved = window.localStorage.getItem("en-auto-language");
    if (saved === "en" || saved === "es") setLanguage(saved);
  }, []);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    window.localStorage.setItem("en-auto-language", language);
    document.title = t.metaTitle;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.metaDescription);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", t.metaTitle);
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute("content", t.metaDescription);
  }, [language, t.metaTitle, t.metaDescription]);

  const country = from ? getCountry(from.countryCode) : undefined;
  const crossesBorder = !!from && !!to && from.countryCode !== to.countryCode;
  const ready = !!from && !!to && !!country && !crossesBorder;

  const route = useQuery({
    queryKey: ["route", from?.lat, from?.lon, to?.lat, to?.lon],
    queryFn: ({ signal }) => {
      if (!from || !to) throw new Error("Pickup and destination are required");
      return drivingRoute(from, to, signal);
    },
    enabled: ready,
    staleTime: Infinity,
    retry: 1,
  });
  const found = ready ? route.data : undefined;

  const comparison = useMemo(
    () =>
      country && from && found
        ? compareFares(country, from, found.km, found.minutes, demand, now)
        : undefined,
    [country, from, found, demand, now],
  );

  let result: ReactNode = null;
  if (from && !country) result = <Message title={t.nothingTitle}>{t.nothingText}</Message>;
  else if (crossesBorder) result = <Message title={t.borderTitle}>{t.borderText}</Message>;
  else if (from && to && country) {
    if (route.isError)
      result = (
        <div>
          <Message title={t.routeErrorTitle}>{t.routeErrorText}</Message>
          <Button className="mt-4" onClick={() => route.refetch()}>
            {t.tryAgain}
          </Button>
        </div>
      );
    else if (route.isPending)
      result = (
        <div role="status">
          <span className="sr-only">{t.workingRoute}</span>
          <div className="h-10 w-3/4 animate-pulse rounded-md bg-muted" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="mt-6 h-16 animate-pulse rounded-md bg-muted" />
          ))}
        </div>
      );
    else if (!found) result = <Message title={t.noRoadTitle}>{t.noRoadText}</Message>;
    else if (found.km > MAX_KM)
      result = (
        <Message title={t.tooFarTitle}>{t.tooFarText(Math.round(found.km), MAX_KM)}</Message>
      );
    else if (comparison)
      result = (
        <FareResults
          comparison={comparison}
          country={country}
          km={found.km}
          from={from}
          to={to}
          language={language}
        />
      );
  }

  return (
    <main>
      <div className="lg:grid lg:min-h-screen lg:grid-cols-[minmax(28rem,34rem)_minmax(0,1fr)]">
        <div className="px-5 pt-5 pb-10 sm:px-8 lg:pb-16">
          <div className="flex items-center justify-between gap-4">
            <p className="font-display text-2xl font-extrabold">{t.brand}</p>
            <ToggleGroup
              type="single"
              value={language}
              onValueChange={(value) => value && setLanguage(value as Language)}
              aria-label={t.language}
              className="shrink-0 gap-0 rounded-full border bg-card p-1"
            >
              <ToggleGroupItem
                value="en"
                aria-label={t.english}
                className="h-9 rounded-full px-3 text-sm font-bold data-[state=on]:bg-foreground data-[state=on]:text-background"
              >
                EN
              </ToggleGroupItem>
              <ToggleGroupItem
                value="es"
                aria-label={t.spanish}
                className="h-9 rounded-full px-3 text-sm font-bold data-[state=on]:bg-foreground data-[state=on]:text-background"
              >
                ES
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <h1 className="mt-8 font-display text-5xl leading-[0.95] font-extrabold text-balance sm:text-6xl">
            {t.heroTitle}
          </h1>
          <p className="mt-4 text-lg text-pretty">{t.heroSubtitle}</p>

          <div className="mt-7">
            <h2 className="text-lg font-bold">{t.tryTrip}</h2>
            <ul className="mt-1">
              {EXAMPLES.map((e) => (
                <li key={e.label} className="border-b last:border-b-0">
                  <button
                    type="button"
                    className="min-h-12 w-full py-2 text-left text-lg text-primary underline-offset-4 hover:underline"
                    onClick={() => {
                      setFrom(e.from);
                      setTo(e.to);
                    }}
                  >
                    {language === "es" ? e.labelEs : e.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <form className="mt-6" onSubmit={(e) => e.preventDefault()}>
            <div className="trip-box relative rounded-xl border-2 border-foreground bg-card pr-14 pl-12">
              <div className="pt-3 pb-1">
                <PlaceField
                  label={t.pickup}
                  placeholder={t.addressOrPlace}
                  value={from}
                  near={to}
                  onChange={setFrom}
                  locate
                  language={language}
                />
              </div>
              <div className="border-t pt-3 pb-1">
                <PlaceField
                  label={t.destination}
                  placeholder={t.addressOrPlace}
                  value={to}
                  near={from}
                  onChange={setTo}
                  language={language}
                />
              </div>
              <button
                type="button"
                aria-label={t.swap}
                title={t.swap}
                disabled={!from && !to}
                className="absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center rounded-full border bg-card hover:bg-muted disabled:opacity-50"
                onClick={() => {
                  setFrom(to);
                  setTo(from);
                }}
              >
                <ArrowUpDown className="size-5" />
              </button>
            </div>

            <fieldset className="mt-5">
              <legend className="font-semibold">{t.trafficDemand}</legend>
              <ToggleGroup
                type="single"
                value={demand}
                onValueChange={(v) => v && setDemand(v as DemandMode)}
                className="mt-2 grid w-full grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:grid-cols-4"
              >
                {DEMAND_OPTIONS.map((d) => (
                  <ToggleGroupItem
                    key={d}
                    value={d}
                    className="h-11 w-full rounded-md px-1 text-sm leading-tight font-semibold hover:bg-card/60 hover:text-foreground data-[state=on]:bg-foreground data-[state=on]:text-background"
                  >
                    {t.demand[d]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              {demand === "live" && (
                <div className="mt-2 text-sm text-muted-foreground">
                  <p>{t.liveDescription}</p>
                  <p className="mt-1 font-semibold text-foreground" role="status">
                    {comparison?.demand.localTime
                      ? t.liveStatus(comparison.demand.localTime, t.demand[comparison.demand.level])
                      : t.liveWaiting}
                  </p>
                </div>
              )}
            </fieldset>
          </form>

          <div className="mt-9">{result}</div>
        </div>
        <div className="relative isolate h-80 border-y lg:sticky lg:top-0 lg:h-screen lg:border-y-0 lg:border-l">
          <ClientOnly fallback={<div className="size-full bg-muted" />}>
            <Suspense fallback={<div className="size-full bg-muted" />}>
              <RouteMap from={from} to={to} path={found?.path} language={language} />
            </Suspense>
          </ClientOnly>
        </div>
      </div>
      <Coverage language={language} />
      <footer className="border-t px-5 py-8 text-muted-foreground sm:px-8">
        <p className="mx-auto max-w-7xl">{t.footer}</p>
      </footer>
    </main>
  );
}
