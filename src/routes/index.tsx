import { lazy, Suspense, useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ArrowUpDown } from "lucide-react";
import { Coverage } from "@/components/fare/coverage";
import { FareResults } from "@/components/fare/fare-results";
import { PlaceField } from "@/components/fare/place-field";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { getCountry } from "@/lib/fares/data";
import { compareFares, DEMAND, type Demand } from "@/lib/fares/estimate";
import { drivingRoute, type Place } from "@/lib/places";

const RouteMap = lazy(() => import("@/components/fare/route-map"));

const title = "Farewise: compare Uber, Cabify and DiDi fares";
const description =
  "Enter a pickup and destination to see estimated Uber, Cabify and DiDi fares side by side, cheapest first, in 16 countries.";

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
): Place => ({ name, detail, countryCode, lat, lon });

const EXAMPLES: { label: string; from: Place; to: Place }[] = [
  {
    label: "Buenos Aires: Obelisco to Aeroparque",
    from: place("Obelisco", "Buenos Aires, Argentina", "AR", -34.6037, -58.3816),
    to: place("Aeroparque Jorge Newbery", "Buenos Aires, Argentina", "AR", -34.5571, -58.4164),
  },
  {
    label: "Madrid: Puerta del Sol to Barajas",
    from: place("Puerta del Sol", "Madrid, Spain", "ES", 40.4169, -3.7035),
    to: place("Barajas Airport T4", "Madrid, Spain", "ES", 40.4915, -3.5936),
  },
  {
    label: "Mexico City: Roma Norte to the airport",
    from: place("Roma Norte", "Mexico City, Mexico", "MX", 19.4195, -99.1625),
    to: place("Mexico City Airport T1", "Mexico City, Mexico", "MX", 19.4361, -99.0826),
  },
];

/** Beyond this, ride apps rarely accept a request, so an estimate would mislead. */
const MAX_KM = 200;

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status">
      <h2 className="font-display text-4xl leading-none font-extrabold">{title}</h2>
      <p className="mt-2 max-w-[42ch] text-lg text-pretty">{children}</p>
    </div>
  );
}

function Index() {
  const [from, setFrom] = useState<Place | null>(null);
  const [to, setTo] = useState<Place | null>(null);
  const [demand, setDemand] = useState<Demand>("normal");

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
        ? compareFares(country, from, found.km, found.minutes, demand)
        : undefined,
    [country, from, found, demand],
  );

  let result: ReactNode;
  if (from && !country)
    result = (
      <Message title="Nothing to compare here">
        Fewer than two of Uber, Cabify and DiDi run rides in this country. The covered countries are
        listed below.
      </Message>
    );
  else if (crossesBorder)
    result = (
      <Message title="That trip crosses a border">
        These apps price trips within one country. Choose a pickup and destination in the same
        country.
      </Message>
    );
  else if (from && to && country) {
    if (route.isError)
      result = (
        <div>
          <Message title="The route did not load">
            The routing service is not responding, so the distance is unknown.
          </Message>
          <Button className="mt-4" onClick={() => route.refetch()}>
            Try again
          </Button>
        </div>
      );
    else if (route.isPending)
      result = (
        <div role="status">
          <span className="sr-only">Working out the route</span>
          <div className="h-10 w-3/4 animate-pulse rounded-md bg-muted" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="mt-6 h-16 animate-pulse rounded-md bg-muted" />
          ))}
        </div>
      );
    else if (!found)
      result = (
        <Message title="No road connects these points">
          Pick a different pickup or destination.
        </Message>
      );
    else if (found.km > MAX_KM)
      result = (
        <Message title="Too far for a city ride">
          This trip is {Math.round(found.km)} km. Ride apps rarely accept trips over {MAX_KM} km, so
          there is no fair estimate.
        </Message>
      );
    else if (comparison)
      result = (
        <FareResults comparison={comparison} country={country} km={found.km} from={from} to={to} />
      );
  } else
    result = (
      <div>
        <h2 className="text-lg font-bold">Try a trip</h2>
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
                {e.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <main>
      <div className="lg:grid lg:min-h-screen lg:grid-cols-[minmax(28rem,34rem)_minmax(0,1fr)]">
        <div className="px-5 pt-5 pb-10 sm:px-8 lg:pb-16">
          <p className="font-display text-2xl font-extrabold">Farewise</p>
          <h1 className="mt-8 font-display text-5xl leading-[0.95] font-extrabold text-balance sm:text-6xl">
            Compare the fare before you pick the app
          </h1>
          <p className="mt-4 text-lg text-pretty">
            Estimated Uber, Cabify and DiDi prices for the same trip, cheapest first.
          </p>

          <form className="mt-7" onSubmit={(e) => e.preventDefault()}>
            <div className="trip-box relative rounded-xl border-2 border-foreground bg-card pr-14 pl-12">
              <div className="pt-3 pb-1">
                <PlaceField
                  label="Pickup"
                  placeholder="Address or place"
                  value={from}
                  near={to}
                  onChange={setFrom}
                  locate
                />
              </div>
              <div className="border-t pt-3 pb-1">
                <PlaceField
                  label="Destination"
                  placeholder="Address or place"
                  value={to}
                  near={from}
                  onChange={setTo}
                />
              </div>
              <button
                type="button"
                aria-label="Swap pickup and destination"
                title="Swap pickup and destination"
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
              <legend className="font-semibold">Traffic and demand</legend>
              <ToggleGroup
                type="single"
                value={demand}
                onValueChange={(v) => v && setDemand(v as Demand)}
                className="mt-2 w-full gap-0 rounded-lg bg-muted p-1"
              >
                {(Object.keys(DEMAND) as Demand[]).map((d) => (
                  <ToggleGroupItem
                    key={d}
                    value={d}
                    className="h-11 flex-auto rounded-md text-base font-semibold hover:bg-card/60 hover:text-foreground data-[state=on]:bg-foreground data-[state=on]:text-background"
                  >
                    {DEMAND[d].label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </fieldset>
          </form>

          <div className="mt-9">{result}</div>
        </div>
        <div className="relative isolate h-80 border-y lg:sticky lg:top-0 lg:h-screen lg:border-y-0 lg:border-l">
          <ClientOnly fallback={<div className="size-full bg-muted" />}>
            <Suspense fallback={<div className="size-full bg-muted" />}>
              <RouteMap from={from} to={to} path={found?.path} />
            </Suspense>
          </ClientOnly>
        </div>
      </div>
      <Coverage />
      <footer className="border-t px-5 py-8 text-muted-foreground sm:px-8">
        <p className="mx-auto max-w-7xl">
          Independent comparison. Not affiliated with Uber, Cabify, DiDi or 99.
        </p>
      </footer>
    </main>
  );
}
