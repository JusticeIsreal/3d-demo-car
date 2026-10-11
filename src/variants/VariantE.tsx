// PROTOTYPE — Variant E "Cinematic": dark game-garage stage, one car at a time.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { brands, cars, locations, carNotes, type Car } from "../cars";
import { useVariantEStore } from "../store/variants";
import { demo, money } from "./demo";
import { CarViewer } from "./CarViewer";
import { shotsFor } from "./shots";

export function VariantE({ onPick }: { onPick: (carId: string) => void }) {
  const idx = useVariantEStore((s) => s.idx);
  const setIdx = useVariantEStore((s) => s.setIdx);
  const openBrand = useVariantEStore((s) => s.openBrand);
  const setOpenBrand = useVariantEStore((s) => s.setOpenBrand);
  const brandRow = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const dock = stage?.querySelector<HTMLElement>(".ve-dock");
    if (!stage || !dock) return;
    const apply = () => {
      const s = getComputedStyle(dock);
      const block =
        dock.offsetHeight +
        parseFloat(s.marginTop) +
        parseFloat(s.marginBottom);
      stage.style.setProperty("--ve-dock-block", `${block}px`);
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(dock);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const row = brandRow.current;
    const btn = row?.querySelector<HTMLElement>(".ve-brand-btn.is-open");
    if (!row || !btn || row.clientWidth === 0) return;
    const left = btn.offsetLeft - row.offsetLeft;
    const right = left + btn.offsetWidth;
    if (left < row.scrollLeft) row.scrollLeft = left;
    else if (right > row.scrollLeft + row.clientWidth)
      row.scrollLeft = right - row.clientWidth;
  }, [openBrand]);

  const car: Car = cars[idx];
  const d = demo[car.id];
  const notes = carNotes(car, d.odometer);
  const shots = shotsFor(car.id);
  const [openShot, setOpenShot] = useState<number | null>(null);

  useEffect(() => {
    setOpenShot(null);
  }, [car.id]);

  useEffect(() => {
    if (openShot == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenShot(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openShot]);

  const go = (i: number) => {
    const next = (i + cars.length) % cars.length;
    setOpenShot(null);
    setIdx(next);
    setOpenBrand(cars[next].brand);
  };

  const pickBrand = (brand: string) => {
    const first = cars.findIndex((c) => c.brand === brand);
    if (first >= 0) go(first);
  };

  return (
    <div className="ve-root">
      <div className="ve-spot" aria-hidden="true" />

      <header className="ve-header">
        <div className="ve-logo">
          <span>◆</span> OGA<em>/</em>AUTOS
        </div>
      </header>

      <main className="ve-main">
        <aside className="ve-select" aria-label="Choose a car">
          <div className="ve-kicker">Select vehicle</div>
          <div className="ve-brands" ref={brandRow}>
            {brands.map((b, i) => {
              const models = cars.filter((c) => c.brand === b);
              const open = openBrand === b;
              return (
                <button
                  key={b}
                  className={`ve-brand-btn${open ? " is-open" : ""}`}
                  style={{ gridRow: i * 2 + 2 }}
                  aria-expanded={open}
                  onClick={() => pickBrand(b)}
                >
                  <span>{b}</span>
                  <small>
                    {models.length} · from{" "}
                    {money(Math.min(...models.map((m) => m.dailyRate)))}
                  </small>
                </button>
              );
            })}
          </div>
          {brands.map((b, i) => {
            const models = cars.filter((c) => c.brand === b);
            const open = openBrand === b;
            return (
              <div
                key={b}
                className={`ve-brand${open ? " is-open" : ""}`}
                style={{ gridRow: i * 2 + 3 }}
              >
                <div className="ve-models">
                  <div>
                    {models.map((m) => (
                      <button
                        key={m.id}
                        className={`ve-model${m.id === car.id ? " is-active" : ""}`}
                        aria-current={m.id === car.id}
                        tabIndex={open ? 0 : -1}
                        onClick={() => go(cars.indexOf(m))}
                      >
                        <img src={`/cars/${m.id}.webp`} alt="" loading="lazy" />
                        <span>
                          <b>{m.model}</b>
                          <small>
                            {m.category} · {money(m.dailyRate)}/day
                          </small>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </aside>

        <section className="ve-stage" ref={stageRef}>
          <div className="ve-title" key={car.id}>
            <div className="ve-meta">
              <span>{car.brand}</span>
              <i />
              {car.year}
              <i />
              {car.category}
              <i />
              {car.fuel}
            </div>

            <div className="ve-model-line">
              <button
                type="button"
                className="ve-arrow ve-arrow-prev "
                onClick={() => go(idx - 1)}
                aria-label="Previous car"
              >
                ‹
              </button>
              <div className="ve-ghost" aria-hidden="true">
                {car.model}
              </div>
              <button
                type="button"
                className="ve-arrow ve-arrow-next"
                onClick={() => go(idx + 1)}
                aria-label="Next car"
              >
                ›
              </button>
            </div>

            <h1 className="ve-name">{car.model}</h1>
          </div>
          <div className={`ve-viewer${openShot != null ? " is-photo" : ""}`}>
            <div className="ve-floor" aria-hidden="true" />
            <CarViewer
              id={car.id}
              camera={[4.5, 0.6, 3.5]}
              autoRotate
              interactive
              dark
            />
            {openShot != null && (
              <div
                className="ve-frame"
                role="dialog"
                aria-label={`${car.model} photo`}
                onClick={() => setOpenShot(null)}
              >
                <div className="ve-frame-plate">
                  <img src={shots[openShot].src} alt="" />
                  <button
                    type="button"
                    className="ve-frame-x"
                    aria-label="Close photo"
                  >
                    ×
                  </button>
                  <a
                    href={shots[openShot].href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Wikimedia Commons
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="ve-dock">
            <section className="ve-shots" aria-label={`${car.model} photos`}>
              <h2>Photos</h2>
              <div className="ve-shot-row">
                {shots.map((shot, i) => (
                  <button
                    key={shot.src}
                    type="button"
                    className={`ve-shot${openShot === i ? " is-on" : ""}`}
                    aria-pressed={openShot === i}
                    aria-label={`Photo ${i + 1} of ${car.model}`}
                    onClick={() => setOpenShot(openShot === i ? null : i)}
                  >
                    <span>
                      <img src={shot.src} alt="" />
                    </span>
                    <em>{String(i + 1).padStart(2, "0")}</em>
                  </button>
                ))}
              </div>
            </section>

            <div className="ve-offer">
              <div className="ve-rate">
                <strong>{money(car.dailyRate)}</strong>
                <small>/ day</small>
              </div>
              <button
                type="button"
                className="ve-cta"
                aria-label={`Book ${car.model}`}
                onClick={() => onPick(car.id)}
              >
                Book <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>

        <aside
          className="ve-copy"
          key={car.id}
          aria-label={`${car.model} details`}
        >
          <section>
            <h2>Specs</h2>
            <ul>
              {notes.map((item) => (
                <li key={`${item.label}-${item.value}`}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </main>
    </div>
  );
}
