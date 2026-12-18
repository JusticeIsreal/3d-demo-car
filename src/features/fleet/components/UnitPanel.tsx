"use client";
import { carNotes, specs } from "@/lib/cars";
import { cubicFeet, mph, usEfficiency, zeroToSixty } from "@/lib/units";
import { demo } from "@/variants/demo";
import { telemetry } from "@/lib/telemetry";
import { useAppSelector } from "@/store/hooks";
import { selectCar } from "../slice/fleetSelectors";
import { Dot, Label, Panel, Pin } from "@/components/ui";
import { Ticker } from "@/components/Ticker";
import { PhotoPicker } from "./PhotoPicker";

const fill = (n: number) => Math.min(Math.max(n, 0.04), 1);

// Specs that get a telemetry bar; the rest stay in the two-column list under them.
const barred = new Set(["Power", "0–100", "Top speed", "Efficiency"]);

export function UnitPanel() {
  const car = useAppSelector(selectCar);
  const t = telemetry(car);
  const s = specs[car.id];
  const eff = usEfficiency(s.efficiency);
  const open = t.week.some(Boolean);
  const brand = car.brand === "Mercedes-Benz" ? "Mercedes" : car.brand;
  const odometer = demo[car.id].odometer;
  // carNotes is metric; swap the two metric values in the list for US ones.
  const us: Record<string, string> = {
    Boot: `${cubicFeet(s.boot)} cu ft`,
    Mileage: `${odometer.toLocaleString("en-US")} mi`,
  };
  const notes = [
    { label: "Year", value: String(car.year) },
    { label: "Body", value: car.category },
    { label: "Fuel", value: car.fuel },
    ...carNotes(car, odometer)
      .filter((n) => !barred.has(n.label))
      .map((n) => ({ label: n.label === "Boot" ? "Cargo" : n.label, value: us[n.label] ?? n.value })),
  ];
  const meters = [
    { label: "Power", fill: fill(s.hp / 700), value: <Ticker value={s.hp} suffix=" hp" /> },
    { label: "0–60", fill: fill((12 - s.accel) / 9), value: <Ticker value={zeroToSixty(s.accel)} decimals={1} suffix=" s" /> },
    { label: "Top speed", fill: fill(s.topSpeed / 260), value: <Ticker value={mph(s.topSpeed)} suffix=" mph" /> },
    { label: eff.label, fill: eff.fill, value: <Ticker value={eff.value} suffix={eff.suffix} /> },
  ];

  return (
    <Panel className="w-full lg:min-h-[22rem]" tilt="left">
      <Label>
        <Dot /> Details
      </Label>
      <h2
        key={car.id}
        className="glitch-in mt-2 text-[1.0625rem] leading-snug tracking-[0.08em] uppercase [text-shadow:0_0_12px_rgb(160_210_255/0.35)] lg:text-[1.1875rem]"
      >
        {brand} {car.model}
      </h2>
      <p
        className={`mt-1.5 flex items-center gap-2 text-sm tracking-[0.12em] uppercase ${open ? "text-cyan" : "text-alert"}`}
      >
        {open ? "Available" : "Booked"}
        <Dot tone={open ? "cyan" : "alert"} />
      </p>

      <ul className="mt-4 space-y-3 border-t border-line pt-4">
        {meters.map((m) => (
          <li key={m.label}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="hud shrink-0 text-mute">{m.label}</span>
              <span className="min-w-0 text-right text-[0.9375rem] tracking-[0.04em] text-ink uppercase">{m.value}</span>
            </div>
            <span className="spec-bar mt-1.5 block" aria-hidden>
              <span style={{ "--v": m.fill } as React.CSSProperties} />
            </span>
          </li>
        ))}
      </ul>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-line pt-4">
        {notes.map((note) => (
          <div key={note.label} className="min-w-0">
            <dt className="hud text-mute">{note.label}</dt>
            <dd className="mt-0.5 text-[0.875rem] tracking-[0.06em] uppercase">
              {note.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Desktop: the photo picker lives here so the space under the car stays clear. Phones have it under the car. */}
      <div className="mt-4 hidden items-center justify-between gap-3 border-t border-line pt-3 lg:flex">
        <span className="hud shrink-0 text-mute">Photos</span>
        <PhotoPicker compact />
      </div>

      <p className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-[0.8125rem] tracking-[0.08em] text-cyan uppercase">
        <Pin />
        <span className="min-w-0">{t.gps}</span>
      </p>
    </Panel>
  );
}
