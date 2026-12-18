"use client";
import { useAppSelector } from "@/store/hooks";
import { selectCar } from "../slice/fleetSelectors";
import { CarStage } from "./CarStage";
import { Stagger } from "@/features/scene/components/Stagger";
import { TravelLink } from "@/features/scene/components/TravelLink";
import { Cta, Panel } from "@/components/ui";
import { Ticker } from "@/components/Ticker";
import { Magnetic, PointerTilt } from "@/components/Motion";
import { FleetStrip } from "./FleetStrip";
import { MobileDrawer } from "./MobileDrawer";
import { PricingPanel } from "./PricingPanel";
import { UnitPanel } from "./UnitPanel";

// Desktop: the whole console fits one screen, side panels and the stage sharing the space above the fleet strip.
// Phone: car, deploy button and car picker stay on the page; telemetry and pricing move into MobileDrawer.
// The car itself is drawn behind all of this by SceneBackdrop; <Stage> just keeps its space open.
export function FleetConsole() {
  const car = useAppSelector(selectCar);

  return (
    <main className="flex min-h-0 flex-1 flex-col gap-4 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-8 lg:gap-5 lg:pt-5 lg:pb-3">
      <div className="grid min-h-0 flex-1 grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)_minmax(0,22rem)] xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)_minmax(0,24rem)]">
        <Stagger
          i={1}
          from="left"
          className="hidden min-w-0 self-start lg:block"
        >
          <PointerTilt>
            <UnitPanel />
          </PointerTilt>
        </Stagger>
        <div className="flex min-h-0 min-w-0 flex-col items-center gap-3 lg:gap-4">
          <Stagger i={3} className="flex w-full flex-1 flex-col">
            <CarStage />
          </Stagger>
          <Stagger i={3} className="w-full max-w-[350px] lg:hidden">
            <Stagger i={1} from="up" className="text-center">
              <h1 className="font-display text-2xl tracking-[0.08em] uppercase">
                {car.brand} {car.model}
              </h1>
            </Stagger>
            <MobileDrawer />
          </Stagger>
          {/* Phone: the button on its own (the price is in the summary bar above it). */}
          <Stagger i={4} className="w-full max-w-md lg:hidden">
            <TravelLink href="/checkout" className="group block">
              <Cta>Reserve this car</Cta>
            </TravelLink>
          </Stagger>
          {/* Desktop: one glass bar with the daily price and the button, the single main action under the car. */}
          <Stagger i={4} className="hidden w-full max-w-[40rem] lg:block">
            <Panel padding="p-2">
              <div className="flex items-center gap-2">
                <p className="flex shrink-0 items-baseline gap-1.5 px-5">
                  <Ticker
                    value={car.dailyRate}
                    prefix="$"
                    className="text-[1.875rem] leading-none font-medium [text-shadow:0_0_14px_rgb(160_220_255/0.5)]"
                  />
                  <span className="hud text-cyan">/day</span>
                </p>
                <span aria-hidden className="h-10 w-px shrink-0 bg-linear-to-b from-transparent via-ice/40 to-transparent" />
                <Magnetic className="min-w-0 flex-1">
                  <TravelLink href="/checkout" className="group block">
                    <Cta>Reserve this car</Cta>
                  </TravelLink>
                </Magnetic>
              </div>
            </Panel>
          </Stagger>
        </div>
        <Stagger
          i={2}
          from="right"
          className="hidden min-w-0 self-start lg:block"
        >
          <PointerTilt>
            <PricingPanel />
          </PointerTilt>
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
