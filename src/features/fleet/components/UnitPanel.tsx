"use client";
import { carNotes } from "@/lib/cars";
import { demo } from "@/variants/demo";
import { telemetry } from "@/lib/telemetry";
import { useAppSelector } from "@/store/hooks";
import { selectCar } from "../slice/fleetSelectors";
import { Dot, Label, Panel, Pin } from "@/components/ui";

export function UnitPanel() {
  const car = useAppSelector(selectCar);
  const t = telemetry(car);
  const open = t.week.some(Boolean);
  const brand = car.brand === "Mercedes-Benz" ? "Mercedes" : car.brand;
  const notes = [
    { label: "Year", value: String(car.year) },
    { label: "Body", value: car.category },
    { label: "Fuel", value: car.fuel },
    ...carNotes(car, demo[car.id].odometer),
  ];

  return (
    <Panel className="w-full lg:min-h-[22rem]" tilt="left">
      <Label>
        <Dot /> Details
      </Label>
      <h2 className="mt-2 text-[1.0625rem] leading-snug tracking-[0.08em] uppercase">
        {brand} {car.model}
      </h2>
      <p
        className={`mt-2 flex items-center gap-2 text-sm tracking-[0.08em] uppercase ${open ? "text-cyan" : "text-alert"}`}
      >
        {open ? "Available" : "Booked"}
        <Dot tone={open ? "cyan" : "alert"} />
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4">
        {notes.map((note) => (
          <div key={note.label} className="min-w-0">
            <dt className="hud text-mute">{note.label}</dt>
            <dd className="mt-0.5 text-[0.9375rem] tracking-[0.06em] uppercase">
              {note.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-[0.8125rem] tracking-[0.06em] text-cyan uppercase">
        <Pin />
        <span className="min-w-0">{t.gps}</span>
      </p>
    </Panel>
  );
}
