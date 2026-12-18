"use client";
import { shotsFor } from "@/variants/shots";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCar, selectShot } from "../slice/fleetSelectors";
import { showShot } from "../slice/fleetSlice";

// "3D" plus one thumbnail per photo. Picking a photo fills the stage with it (CarStage); "3D" goes back to the model.
// compact: the small row inside the desktop details card. Otherwise the larger phone row under the car.
export function PhotoPicker({ compact = false }: { compact?: boolean }) {
  const dispatch = useAppDispatch();
  const car = useAppSelector(selectCar);
  const index = useAppSelector(selectShot);
  const shots = shotsFor(car.id);
  const size = compact ? "h-8 w-11" : "h-12 w-14 sm:h-16 sm:w-24";
  return (
    <div className={`flex max-w-full items-center overflow-x-auto ${compact ? "gap-1" : "gap-1.5"}`}>
      <button
        type="button"
        aria-pressed={index === null}
        onClick={() => dispatch(showShot(null))}
        className={`hud shrink-0 border transition ${compact ? "h-8 px-2 text-[0.6875rem]" : "h-12 px-2.5 sm:h-16 sm:px-3"} ${index === null ? "border-cyan/60 bg-cyan/15 text-cyan shadow-[inset_0_0_12px_rgb(39_225_255/0.35)]" : "border-line text-mute hover:text-ink"}`}
      >
        3D
      </button>
      {shots.map((item, i) => (
        <button
          key={item.src}
          type="button"
          aria-label={`${car.model} photo ${i + 1}`}
          aria-pressed={i === index}
          onClick={() => dispatch(showShot(i))}
          className={`shrink-0 overflow-hidden border transition ${size} ${i === index ? "border-cyan shadow-[0_0_10px_var(--color-cyan)]" : "border-line opacity-70 hover:opacity-100"}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- remote Commons thumbnails, same as before */}
          <img src={item.src} alt="" className="h-full w-full object-cover" />
        </button>
      ))}
    </div>
  );
}
