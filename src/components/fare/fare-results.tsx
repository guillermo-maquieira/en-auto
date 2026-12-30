import { ArrowUpRight } from "lucide-react";
import type { AppId, Basis, Country } from "@/lib/fares/data";
import { CLOSE_CALL, formatFare, type Comparison, type Estimate } from "@/lib/fares/estimate";
import type { Place } from "@/lib/places";
import { cn } from "@/lib/utils";

const BAR: Record<AppId, string> = {
  uber: "bg-uber",
  cabify: "bg-cabify",
  didi: "bg-didi",
};
const BASIS: Record<Basis, string> = {
  published: "Based on published fares",
  compared: "Based on price checks",
  rough: "Rough estimate",
};

function appLink(e: Estimate, from: Place, to: Place): { href: string; label: string } {
  if (e.app === "uber") {
    const q = new URLSearchParams({
      action: "setPickup",
      "pickup[latitude]": String(from.lat),
      "pickup[longitude]": String(from.lon),
      "pickup[nickname]": from.name,
      "dropoff[latitude]": String(to.lat),
      "dropoff[longitude]": String(to.lon),
      "dropoff[nickname]": to.name,
    });
    return { href: `https://m.uber.com/ul/?${q}`, label: "Open this trip in Uber" };
  }
  if (e.app === "cabify") return { href: "https://cabify.com/", label: "Go to Cabify" };
  return e.name === "99"
    ? { href: "https://99app.com/", label: "Go to 99" }
    : { href: "https://web.didiglobal.com/", label: "Go to DiDi" };
}

function verdict({ estimates, tooClose, saving }: Comparison, currency: string) {
  const [first, second] = estimates;
  const last = estimates[estimates.length - 1];
  if (!first || !second || !last) return { title: "", text: "" };
  if (tooClose) {
    const tied = estimates.filter((e) => (e.price - first.price) / e.price < CLOSE_CALL);
    const names = tied.map((e) => e.name);
    return {
      title: "Too close to call",
      text: `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]} should cost about the same. Check ${tied.length > 2 ? "all of them" : "both"} before you book.`,
    };
  }
  const unsure = first.tariff.basis === "rough" || second.tariff.basis === "rough";
  return {
    title: unsure ? `${first.name} may be cheapest` : `${first.name} looks cheapest`,
    text: unsure
      ? `About ${formatFare(Number(saving.toPrecision(2)), currency)} less than ${last.name}, but local price data is thin. Check both.`
      : `About ${formatFare(Number(saving.toPrecision(2)), currency)} less than ${last.name} for this trip.`,
  };
}

export function FareResults({
  comparison,
  country,
  km,
  from,
  to,
}: {
  comparison: Comparison;
  country: Country;
  km: number;
  from: Place;
  to: Place;
}) {
  const { estimates, missing, minutes, tooClose } = comparison;
  const top = Math.max(...estimates.map((e) => e.high));
  const { title, text } = verdict(comparison, country.currency);
  const pct = (n: number) => `${(n / top) * 100}%`;

  return (
    <section aria-label="Fare comparison">
      <div aria-live="polite">
        <h2 className="font-display text-4xl leading-none font-extrabold sm:text-5xl">{title}</h2>
        <p className="mt-2 max-w-[42ch] text-lg text-pretty">{text}</p>
      </div>
      <p className="mt-1 text-muted-foreground">
        {km < 10 ? km.toFixed(1) : Math.round(km)} km, about {Math.round(minutes)} min
      </p>

      <ol className="mt-5 border-t">
        {estimates.map((e, i) => {
          const link = appLink(e, from, to);
          const best = i === 0 && !tooClose;
          return (
            <li key={e.app} className="border-b py-4">
              <div className="flex items-end justify-between gap-4">
                <h3 className="text-xl font-bold">{e.name}</h3>
                <p
                  className={cn(
                    "font-display text-4xl leading-none font-extrabold whitespace-nowrap tabular-nums",
                    best && "rounded-md bg-best px-2 py-1 text-best-foreground",
                  )}
                >
                  {formatFare(e.price, country.currency)}
                </p>
              </div>
              <div className="relative mt-3 h-3 rounded-full bg-muted" aria-hidden>
                <div
                  className={cn("absolute inset-y-0 rounded-full opacity-30", BAR[e.app])}
                  style={{ left: pct(e.low), width: pct(e.high - e.low) }}
                />
                <div
                  className={cn("fare-bar absolute inset-y-0 left-0 rounded-full", BAR[e.app])}
                  style={{ width: pct(e.price) }}
                />
              </div>
              <p className="mt-2 flex flex-wrap justify-between gap-x-4 text-muted-foreground">
                <span>
                  Likely {formatFare(e.low, country.currency)} to{" "}
                  {formatFare(e.high, country.currency).replace(`${country.currency} `, "")}
                </span>
                <span>{BASIS[e.tariff.basis]}</span>
              </p>
              <div className="mt-2 flex flex-wrap items-start justify-between gap-x-4">
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {link.label}
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
                <details className="group open:w-full">
                  <summary className="flex min-h-10 cursor-pointer items-center underline decoration-border underline-offset-4 hover:decoration-foreground">
                    Why this price
                  </summary>
                  <p className="max-w-[60ch] pb-1 text-pretty">
                    {e.tariff.why}{" "}
                    <a
                      href={e.tariff.source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary underline underline-offset-4"
                    >
                      {e.tariff.source.label}
                    </a>
                  </p>
                </details>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 space-y-1 text-muted-foreground">
        {missing.map((m) => (
          <p key={m.app}>{m.reason}</p>
        ))}
        {country.note && <p>{country.note}</p>}
        <p>
          Estimates for the standard car, before tolls, airport fees and promo codes. Smaller towns
          may not have every app.
        </p>
      </div>
    </section>
  );
}
