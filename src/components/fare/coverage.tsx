import { Check, Minus } from "lucide-react";
import { appsIn, COUNTRIES, RATES_CHECKED, RATES_CHECKED_ES, type AppId } from "@/lib/fares/data";
import { COPY, countryName, type Language } from "@/lib/i18n";

const APPS: { id: AppId; name: string }[] = [
  { id: "uber", name: "Uber" },
  { id: "cabify", name: "Cabify" },
  { id: "didi", name: "DiDi" },
];

export function Coverage({ language }: { language: Language }) {
  const t = COPY[language];
  const rows = COUNTRIES.map((c) => ({ c, apps: appsIn(c) })).sort(
    (a, b) => b.apps.length - a.apps.length || a.c.name.localeCompare(b.c.name),
  );
  return (
    <section className="border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20 lg:py-24">
        <div>
          <h2 className="font-display text-5xl leading-none font-extrabold">
            {t.countriesTitle(COUNTRIES.length)}
          </h2>
          <p className="mt-4 max-w-[50ch] text-lg text-pretty">{t.countriesText}</p>
          <h3 className="mt-10 text-2xl font-bold">{t.howEstimate}</h3>
          <div className="mt-3 max-w-[56ch] space-y-3 text-lg text-pretty">
            <p>{t.howEstimate1}</p>
            <p>{t.howEstimate2}</p>
            <p>{t.howEstimate3(language === "es" ? RATES_CHECKED_ES : RATES_CHECKED)}</p>
            <p>{t.howEstimate4}</p>
          </div>
        </div>
        <table className="w-full self-start text-left text-lg">
          <caption className="sr-only">{t.coverageCaption}</caption>
          <thead>
            <tr className="border-b">
              <th scope="col" className="py-3 font-bold">
                {t.country}
              </th>
              {APPS.map((a) => (
                <th key={a.id} scope="col" className="w-20 py-3 text-center font-bold sm:w-24">
                  {a.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ c, apps }) => (
              <tr key={c.code} className="border-b">
                <th scope="row" className="py-2.5 font-medium">
                  {countryName(c, language)}
                </th>
                {APPS.map((a) => (
                  <td key={a.id} className="text-center">
                    {apps.includes(a.id) ? (
                      a.id === "didi" && c.didiBrand ? (
                        <span>
                          {t.as} {c.didiBrand}
                        </span>
                      ) : (
                        <>
                          <Check className="mx-auto size-5 text-primary" aria-hidden />
                          <span className="sr-only">{t.yes}</span>
                        </>
                      )
                    ) : (
                      <>
                        <Minus className="mx-auto size-5 text-muted-foreground/60" aria-hidden />
                        <span className="sr-only">{t.no}</span>
                      </>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
