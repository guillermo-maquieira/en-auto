import { Check, Minus } from "lucide-react";
import { appsIn, COUNTRIES, RATES_CHECKED, type AppId } from "@/lib/fares/data";

const APPS: { id: AppId; name: string }[] = [
  { id: "uber", name: "Uber" },
  { id: "cabify", name: "Cabify" },
  { id: "didi", name: "DiDi" },
];

export function Coverage() {
  const rows = COUNTRIES.map((c) => ({ c, apps: appsIn(c) })).sort(
    (a, b) => b.apps.length - a.apps.length || a.c.name.localeCompare(b.c.name),
  );
  return (
    <section className="border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20 lg:py-24">
        <div>
          <h2 className="font-display text-5xl leading-none font-extrabold">
            {COUNTRIES.length} countries with a choice
          </h2>
          <p className="mt-4 max-w-[50ch] text-lg text-pretty">
            Only countries where at least two of the three companies run rides are included.
            Elsewhere there is nothing to compare.
          </p>
          <h3 className="mt-10 text-2xl font-bold">How the estimate works</h3>
          <div className="mt-3 max-w-[56ch] space-y-3 text-lg text-pretty">
            <p>
              Each fare adds a starting price, the distance and the driving time, using local rates
              for each app. Rush hour raises both the time and the price.
            </p>
            <p>
              Cabify publishes its rates by city. Uber publishes average prices for airports and
              cities. DiDi publishes neither, so its rates come from price checks others have run
              against Uber.
            </p>
            <p>
              None of this is a live quote. The apps set the final price when you request, so open
              the top two before you book. Rates were checked on {RATES_CHECKED}.
            </p>
            <p>
              The addresses you type go to OpenStreetMap-based search and routing services to find
              the route. They are not saved here.
            </p>
          </div>
        </div>
        <table className="w-full self-start text-left text-lg">
          <caption className="sr-only">Apps available in each country</caption>
          <thead>
            <tr className="border-b">
              <th scope="col" className="py-3 font-bold">
                Country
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
                  {c.name}
                </th>
                {APPS.map((a) => (
                  <td key={a.id} className="text-center">
                    {apps.includes(a.id) ? (
                      a.id === "didi" && c.didiBrand ? (
                        <span>as {c.didiBrand}</span>
                      ) : (
                        <>
                          <Check className="mx-auto size-5 text-primary" aria-hidden />
                          <span className="sr-only">Yes</span>
                        </>
                      )
                    ) : (
                      <>
                        <Minus className="mx-auto size-5 text-muted-foreground/60" aria-hidden />
                        <span className="sr-only">No</span>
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
