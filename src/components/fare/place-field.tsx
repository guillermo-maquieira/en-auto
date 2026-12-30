import { useEffect, useId, useRef, useState } from "react";
import { LocateFixed, X } from "lucide-react";
import { getCountry } from "@/lib/fares/data";
import { placeAt, searchPlaces, type Place } from "@/lib/places";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  placeholder: string;
  value: Place | null;
  near?: Place | null;
  onChange: (place: Place | null) => void;
  locate?: boolean;
}

type Status = "idle" | "loading" | "done" | "error";

export function PlaceField({ label, placeholder, value, near, onChange, locate }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [results, setResults] = useState<Place[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [active, setActive] = useState(0);
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState("");

  const query = text.trim();
  useEffect(() => {
    if (!typing || query.length < 3) return;
    const abort = new AbortController();
    const timer = setTimeout(() => {
      setStatus("loading");
      searchPlaces(query, near, abort.signal)
        .then((places) => {
          setResults(places);
          setActive(0);
          setStatus("done");
        })
        .catch(() => {
          if (!abort.signal.aborted) setStatus("error");
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query, typing, near]);

  const pick = (place: Place) => {
    onChange(place);
    setTyping(false);
    setResults([]);
    setStatus("idle");
    setNotice("");
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setNotice("Your browser cannot share a location. Type an address instead.");
      return;
    }
    setLocating(true);
    setNotice("");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const place = await placeAt(coords.latitude, coords.longitude);
          if (place) pick({ ...place, name: place.name });
          else setNotice("No address found here. Type one instead.");
        } catch {
          setNotice("Could not look up your address. Type one instead.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setNotice("Location access was refused. Type an address instead.");
      },
      { timeout: 10000 },
    );
  };

  const open = typing && query.length >= 3 && status !== "idle";
  const shown = typing ? text : value ? [value.name, value.detail].filter(Boolean).join(", ") : "";

  return (
    <div className="relative">
      <label htmlFor={id} className="block text-sm font-semibold text-muted-foreground">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <input
          ref={input}
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && results[active] ? `${id}-${active}` : undefined}
          autoComplete="off"
          className="h-10 w-full min-w-0 truncate bg-transparent text-lg font-medium outline-hidden placeholder:text-muted-foreground/80"
          placeholder={placeholder}
          value={shown}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            setTyping(true);
            setText(e.target.value);
            setNotice("");
            if (e.target.value.trim().length < 3) {
              setResults([]);
              setStatus("idle");
            }
            if (value) onChange(null);
          }}
          onBlur={() => setTimeout(() => setStatus("idle"), 150)}
          onKeyDown={(e) => {
            if (!open) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const n = results.length || 1;
              setActive((a) => (a + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
            } else if (e.key === "Enter") {
              const place = results[active];
              if (place) {
                e.preventDefault();
                pick(place);
              }
            } else if (e.key === "Escape") setStatus("idle");
          }}
        />
        {shown ? (
          <button
            type="button"
            aria-label={`Clear ${label.toLowerCase()}`}
            className="grid size-10 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={() => {
              onChange(null);
              setText("");
              setTyping(false);
              setResults([]);
              input.current?.focus();
            }}
          >
            <X className="size-4" />
          </button>
        ) : locate ? (
          <button
            type="button"
            aria-label="Use my location"
            title="Use my location"
            disabled={locating}
            className="grid size-10 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-60"
            onClick={useMyLocation}
          >
            <LocateFixed className={cn("size-5", locating && "animate-pulse")} />
          </button>
        ) : null}
      </div>
      {notice && (
        <p role="status" className="pb-2 text-sm text-destructive">
          {notice}
        </p>
      )}
      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={`${label} suggestions`}
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          {status === "loading" && results.length === 0 && (
            <li className="px-3 py-2.5 text-muted-foreground">Searching…</li>
          )}
          {status === "error" && (
            <li className="px-3 py-2.5 text-destructive">
              Address search is not responding. Try again in a moment.
            </li>
          )}
          {status === "done" && results.length === 0 && (
            <li className="px-3 py-2.5 text-muted-foreground">
              Nothing found. Try adding the city name.
            </li>
          )}
          {status !== "error" &&
            results.map((place, i) => (
              <li
                key={`${place.lat},${place.lon},${place.name}`}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                className={cn(
                  "grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md px-3 py-2",
                  i === active && "bg-accent text-accent-foreground",
                )}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(place);
                }}
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{place.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {place.detail}
                  </span>
                </span>
                {!getCountry(place.countryCode) && (
                  <span className="text-sm text-muted-foreground">Not covered</span>
                )}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
