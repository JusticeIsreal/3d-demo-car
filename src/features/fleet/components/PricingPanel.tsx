"use client";
import { money, priceNotes } from "@/lib/cars";
import { telemetry } from "@/lib/telemetry";
import { useAppSelector } from "@/store/hooks";
import { selectCar } from "../slice/fleetSelectors";
import { Check, Dot, Label, Panel } from "@/components/ui";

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
        <span className="font-display text-[2.5rem] leading-none tabular-nums [-webkit-text-stroke:1.2px_currentColor] [text-shadow:0_0_16px_rgb(230_238_255/0.55)]">
          {money(car.dailyRate)}
        </span>
        <span className="hud text-sm text-cyan">/ day</span>
      </p>
      <PriceList title="Stays" rows={notes.stays} />
      <PriceList title="Add-ons" rows={notes.addons} />
      <p className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-[0.8125rem] tracking-[0.06em] text-cyan uppercase">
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
            <dd className="text-[0.9375rem] tracking-[0.06em] whitespace-nowrap uppercase">
              {row.value}
              {row.note && (
                <span className="mr-2 text-[0.6625rem] tracking-[0.08em] text-cyan">
                  {" - "}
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
