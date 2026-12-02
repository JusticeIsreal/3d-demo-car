"use client";
import Link from "next/link";
import { telemetry } from "@/lib/telemetry";
import { useAppSelector } from "@/store/hooks";
import { selectCar } from "../slice/fleetSelectors";
import { Stage } from "@/features/scene/components/Stage";
import { Stagger } from "@/features/scene/components/Stagger";
import { TravelLink } from "@/features/scene/components/TravelLink";
import { Cta, Label } from "@/components/ui";
import { FleetStrip } from "./FleetStrip";
import { MobileDrawer } from "./MobileDrawer";
import { PricingPanel } from "./PricingPanel";
import { UnitPanel } from "./UnitPanel";

// Desktop: the whole console fits one screen, side panels and the stage sharing the space above the fleet strip.
// Phone: car, deploy button and car picker stay on the page; telemetry and pricing move into MobileDrawer.
// The car itself is drawn behind all of this by SceneBackdrop; <Stage> just keeps its space open.
export function FleetConsole() {
  const car = useAppSelector(selectCar);
  const t = telemetry(car);

  return (
    <main className="flex min-h-0 flex-1 flex-col gap-4 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-8 lg:gap-5 lg:pt-5 lg:pb-3">
      <div className="grid min-h-0 flex-1 grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)_minmax(0,22rem)] xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)_minmax(0,24rem)]">
        <Stagger
          i={1}
          from="left"
          className="hidden min-w-0 self-start lg:block"
        >
          <UnitPanel />
        </Stagger>
        <div className="flex min-h-0 min-w-0 flex-col items-center gap-3 lg:gap-4">
          <Stagger i={3} className="flex w-full flex-1 flex-col">
            <Stage />
          </Stagger>
          <Stagger i={3} className="w-full max-w-[350px] lg:hidden">
            <Stagger i={1} from="up" className="text-center">
              <h1 className="font-display text-2xl tracking-[0.08em] uppercase">
                {car.brand} {car.model}
              </h1>
            </Stagger>
            <MobileDrawer />
          </Stagger>
          <Stagger i={4} className="w-full max-w-md">
            <TravelLink href="/checkout" className="group block">
              <Cta>Reserve this car</Cta>
            </TravelLink>
          </Stagger>
        </div>
        <Stagger
          i={2}
          from="right"
          className="hidden min-w-0 self-start lg:block"
        >
          <PricingPanel />
        </Stagger>
      </div>
      <Stagger i={6}>
        <div id="fleet" className="scroll-mt-6">
          <FleetStrip />
        </div>
      </Stagger>
    </main>
  );
}
