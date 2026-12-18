"use client";
import { shotsFor } from "@/variants/shots";
import { useAppSelector } from "@/store/hooks";
import { selectCar, selectShot } from "../slice/fleetSelectors";
import { Stage } from "@/features/scene/components/Stage";
import { PhotoPicker } from "./PhotoPicker";

// The 3D car is drawn behind this box. Picking a photo fills the same box with it. The picker sits under the car on
// phones; on desktop it lives in the details card so the space under the car is just the car and the reserve bar.
export function CarStage() {
  const car = useAppSelector(selectCar);
  const index = useAppSelector(selectShot);
  const shot = index === null ? null : shotsFor(car.id)[index];

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col">
      <Stage className="min-h-40 w-full flex-1" />
      {shot && (
        <section
          aria-label={`${car.model} photos`}
          className="absolute inset-0 z-10 flex items-center justify-center bg-void px-3 pt-2 pb-24 lg:pb-2"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- remote Commons photo, same as before */}
          <img
            src={shot.src}
            alt={`${car.brand} ${car.model}`}
            className="max-h-full max-w-full object-contain"
          />
        </section>
      )}
      <div className="absolute inset-x-0 bottom-2 z-20 flex justify-center px-2 lg:hidden">
        <div className="bevel glass max-w-full p-1.5 outline outline-ice/25 [--bevel:6px]">
          <PhotoPicker />
        </div>
      </div>
    </div>
  );
}
