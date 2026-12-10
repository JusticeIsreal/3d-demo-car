"use client";
import { shotsFor } from "@/variants/shots";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCar, selectShot } from "../slice/fleetSelectors";
import { showShot } from "../slice/fleetSlice";
import { Stage } from "@/features/scene/components/Stage";

// The 3D car is drawn behind this box. The photo row stays on screen so the pictures are visible
// without a second page; picking one fills the same box. The fleet strip below still switches cars.
export function CarStage() {
  const dispatch = useAppDispatch();
  const car = useAppSelector(selectCar);
  const shots = shotsFor(car.id);
  // Kept in the fleet slice (no local state, per the lint rule); picking another car resets it to the first photo.
  const index = useAppSelector(selectShot);
  const shot = index === null ? null : shots[index];

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col">
      <Stage className="min-h-40 w-full flex-1" />
      {shot && (
        <section
          aria-label={`${car.model} photos`}
          className="absolute inset-0 z-10 flex items-center justify-center bg-void px-3 pt-2 pb-24"
        >
          <img
            src={shot.src}
            alt={`${car.brand} ${car.model}`}
            className="max-h-full max-w-full object-contain"
          />
        </section>
      )}
      <div className="absolute inset-x-0 bottom-2 z-20 flex justify-center px-2">
        <div className="bevel glass flex max-w-full items-center gap-1.5 overflow-x-auto p-1.5 outline outline-ice/25 [--bevel:6px]">
          <button
            type="button"
            aria-pressed={index === null}
            onClick={() => dispatch(showShot(null))}
            className={`hud h-12 shrink-0 px-2.5 transition sm:h-16 sm:px-3 lg:h-12 ${index === null ? "bg-cyan/15 text-cyan shadow-[inset_0_0_12px_rgb(39_225_255/0.35)]" : "text-mute hover:text-ink"}`}
          >
            Model
          </button>
          {shots.map((item, i) => (
            <button
              key={item.src}
              type="button"
              aria-label={`${car.model} photo ${i + 1}`}
              aria-pressed={i === index}
              onClick={() => dispatch(showShot(i))}
              className={`h-12 w-14 shrink-0 overflow-hidden border transition sm:h-16 sm:w-24 lg:h-12 lg:w-[4.5rem] ${i === index ? "border-cyan shadow-[0_0_10px_var(--color-cyan)]" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <img
                src={item.src}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
