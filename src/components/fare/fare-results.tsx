import { ArrowUpRight } from "lucide-react";
import { appsIn, type AppId, type Country } from "@/lib/fares/data";
import { CLOSE_CALL, formatFare, type Comparison, type Estimate } from "@/lib/fares/estimate";
import {
  COPY,
  countryName,
  translateNote,
  translateSource,
  translateWhy,
  type Copy,
  type Language,
} from "@/lib/i18n";
import { placeName, type Place } from "@/lib/places";
import { cn } from "@/lib/utils";

const BAR: Record<AppId, string> = {
  uber: "bg-uber",
  cabify: "bg-cabify",
  didi: "bg-didi",
};

function appLink(
  e: Estimate,
  from: Place,
  to: Place,
  language: Language,
  t: Copy,
): { href: string; label: string } {
  if (e.app === "uber") {
    const q = new URLSearchParams({
      action: "setPickup",
      "pickup[latitude]": String(from.lat),
      "pickup[longitude]": String(from.lon),
      "pickup[nickname]": placeName(from, language),
      "dropoff[latitude]": String(to.lat),
      "dropoff[longitude]": String(to.lon),
      "dropoff[nickname]": placeName(to, language),
    });
    return { href: `https://m.uber.com/ul/?${q}`, label: t.uberLink };
  }
  if (e.app === "cabify") return { href: "https://cabify.com/", label: t.cabifyLink };
  return e.name === "99"
    ? { href: "https://99app.com/", label: t.ninetyNineLink }
    : { href: "https://web.didiglobal.com/", label: t.didiLink };
}

function verdict(
  { estimates, tooClose, saving }: Comparison,
  currency: string,
  language: Language,
) {
  const t = COPY[language];
  const [first, second] = estimates;
  const last = estimates[estimates.length - 1];
  if (!first || !second || !last) return { title: "", text: "" };
  if (tooClose) {
    const tied = estimates.filter((e) => (e.price - first.price) / e.price < CLOSE_CALL);
    const names = new Intl.ListFormat(language, { style: "long", type: "conjunction" }).format(
      tied.map((e) => e.name),
    );
    return {
      title: t.tooCloseTitle,
      text: t.tooCloseText(names, tied.length),
    };
  }
  const unsure = first.tariff.basis === "rough" || second.tariff.basis === "rough";
  const savingText = formatFare(Number(saving.toPrecision(2)), currency, language);
  return {
    title: unsure ? t.mayBeCheapest(first.name) : t.looksCheapest(first.name),
    text: unsure ? t.unsureText(savingText, last.name) : t.sureText(savingText, last.name),
  };
}

export function FareResults({
  comparison,
  country,
  km,
  from,
  to,
  language,
}: {
  comparison: Comparison;
  country: Country;
  km: number;
  from: Place;
  to: Place;
  language: Language;
}) {
  const t = COPY[language];
  const { estimates, missing, minutes, tooClose } = comparison;
  const top = Math.max(...estimates.map((e) => e.high));
  const { title, text } = verdict(comparison, country.currency, language);
  const pct = (n: number) => `${(n / top) * 100}%`;
  const distance = new Intl.NumberFormat(language, {
    maximumFractionDigits: km < 10 ? 1 : 0,
  }).format(km);

  return (
    <section aria-label={t.comparisonLabel}>
      <div aria-live="polite">
        <h2 className="font-display text-4xl leading-none font-extrabold sm:text-5xl">{title}</h2>
        <p className="mt-2 max-w-[42ch] text-lg text-pretty">{text}</p>
      </div>
      <p className="mt-1 text-muted-foreground">{t.tripStats(distance, Math.round(minutes))}</p>

      <ol className="mt-5 border-t">
        {estimates.map((e, i) => {
          const link = appLink(e, from, to, language, t);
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
                  {formatFare(e.price, country.currency, language)}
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
                  {t.likely} {formatFare(e.low, country.currency, language)} {t.to}{" "}
                  {formatFare(e.high, country.currency, language)
                    .replace(country.currency, "")
                    .trim()}
                </span>
                <span>{t.basis[e.tariff.basis]}</span>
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
                    {t.whyPrice}
                  </summary>
                  <p className="max-w-[60ch] pb-1 text-pretty">
                    {translateWhy(e.tariff.why, language)}{" "}
                    <a
                      href={e.tariff.source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary underline underline-offset-4"
                    >
                      {translateSource(e.tariff.source.label, language)}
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
          <p key={m.app}>
            {language === "es"
              ? appsIn(country).includes(m.app)
                ? t.missingNotListed(m.name)
                : t.missingNotOperating(m.name, countryName(country, language))
              : m.reason}
          </p>
        ))}
        {country.note && <p>{translateNote(country.note, language)}</p>}
        <p>{t.estimateNote}</p>
      </div>
    </section>
  );
}
