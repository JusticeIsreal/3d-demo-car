"use client";
import { priceNotes } from "@/lib/cars";
import { telemetry } from "@/lib/telemetry";
import { useAppSelector } from "@/store/hooks";
import { selectCar } from "../slice/fleetSelectors";
import { Check, Dot, Label, Panel } from "@/components/ui";
import { Ticker } from "@/components/Ticker";

export function PricingPanel() {
  const car = useAppSelector(selectCar);
  const t = telemetry(car);
  const notes = priceNotes(car);

  return (
    <Panel className="w-full lg:min-h-[22rem]" tilt="right">
      <Label>
        <Dot /> Rental pricing
      </Label>
      <p className="mt-2 flex items-baseline gap-3">
        <Ticker
          value={car.dailyRate}
          prefix="$"
          className="text-[2.75rem] leading-none font-medium tracking-[-0.02em] [text-shadow:0_0_18px_rgb(160_220_255/0.55)]"
        />
        <span className="hud text-sm text-cyan">/ day</span>
      </p>
      <PriceList title="Stays" rows={notes.stays} />
      <PriceList title="Add-ons" rows={notes.addons} />
      <p className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-[0.8125rem] tracking-[0.08em] text-cyan uppercase">
        <Check />
        <span className="min-w-0">{t.rideshare}</span>
      </p>
    </Panel>
  );
}

function PriceList({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: string; note?: string }[];
}) {
  return (
    <div className="mt-4 border-t border-line pt-3">
      <Label>{title}</Label>
      <dl className="mt-1">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-3 py-1.5"
          >
            <dt className="hud text-mute">{row.label}</dt>
            <dd className="font-mono text-[0.9375rem] tracking-[0.02em] whitespace-nowrap tabular-nums uppercase">
              {row.value}
              {row.note && (
                <span className="ml-1.5 font-sans text-[0.75rem] tracking-[0.08em] text-cyan">
                  {"· "}
                  {row.note}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
