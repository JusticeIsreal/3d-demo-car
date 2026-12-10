"use client";
import { carNotes, specs, type Car } from "@/lib/cars";
import { demo } from "@/variants/demo";
import { telemetry } from "@/lib/telemetry";
import { useAppSelector } from "@/store/hooks";
import { selectCar } from "../slice/fleetSelectors";
import { Dot, Label, Panel, Pin } from "@/components/ui";
import { Ticker } from "@/components/Ticker";

const clamp = (n: number) => Math.min(Math.max(n, 0.04), 1);

// How full each spec bar is, 0 to 1, on a scale shared by the whole fleet. Display only; the specs are unchanged.
function bars(car: Car) {
  const s = specs[car.id];
  const litres = Number(s.efficiency.match(/([\d.]+) L\/100km/)?.[1]);
  const range = Number(s.efficiency.match(/^(\d+) km range/)?.[1]);
  return {
    power: clamp(s.hp / 700),
    accel: clamp((12 - s.accel) / 9),
    top: clamp(s.topSpeed / 260),
    // Longer EV range or lower fuel use fills more; plug-ins sit near the top.
    efficiency: range ? clamp(range / 700) : s.efficiency.includes("EV") ? 0.86 : clamp((16 - litres) / 12),
  };
}

// The specs that get a telemetry bar; everything else stays in the two-column list under them.
const barred = new Set(["Power", "0–100", "Top speed", "Efficiency"]);

export function UnitPanel() {
  const car = useAppSelector(selectCar);
  const t = telemetry(car);
  const s = specs[car.id];
  const b = bars(car);
  const open = t.week.some(Boolean);
  const brand = car.brand === "Mercedes-Benz" ? "Mercedes" : car.brand;
  const all = carNotes(car, demo[car.id].odometer);
  const efficiency = all.find((n) => n.label === "Efficiency")?.value ?? s.efficiency;
  const notes = [
    { label: "Year", value: String(car.year) },
    { label: "Body", value: car.category },
    { label: "Fuel", value: car.fuel },
    ...all.filter((n) => !barred.has(n.label)),
  ];
  const meters = [
    { label: "Power", fill: b.power, value: <Ticker value={s.hp} suffix=" hp" /> },
    { label: "0–100", fill: b.accel, value: <Ticker value={s.accel} decimals={1} suffix=" s" /> },
    { label: "Top speed", fill: b.top, value: <Ticker value={s.topSpeed} suffix=" km/h" /> },
    { label: "Efficiency", fill: b.efficiency, value: <span className="font-mono">{efficiency}</span> },
  ];

  return (
    <Panel className="w-full lg:min-h-[22rem]" tilt="left">
      <Label>
        <Dot /> Details
      </Label>
      <h2 className="mt-2 text-[1.0625rem] leading-snug tracking-[0.08em] uppercase [text-shadow:0_0_12px_rgb(160_210_255/0.35)] lg:text-[1.1875rem]">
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
              <span className="min-w-0 text-right text-[0.875rem] tracking-[0.04em] text-ink uppercase">{m.value}</span>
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
      <p className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-[0.8125rem] tracking-[0.08em] text-cyan uppercase">
        <Pin />
        <span className="min-w-0">{t.gps}</span>
      </p>
    </Panel>
  );
}
