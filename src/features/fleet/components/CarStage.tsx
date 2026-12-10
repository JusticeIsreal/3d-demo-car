"use client";
import { useEffect, useState } from "react";
import { shotsFor } from "@/variants/shots";
import { useAppSelector } from "@/store/hooks";
import { selectCar } from "../slice/fleetSelectors";
import { Stage } from "@/features/scene/components/Stage";

// The 3D car is drawn behind this box. The photo row stays on screen so the pictures are visible
// without a second page; picking one fills the same box. The fleet strip below still switches cars.
export function CarStage() {
  const car = useAppSelector(selectCar);
  const shots = shotsFor(car.id);
  const [index, setIndex] = useState<number | null>(null);
  const shot = index === null ? null : shots[index];

  useEffect(() => {
    setIndex((current) => (current === null ? null : 0));
  }, [car.id]);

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
        <div className="flex max-w-full items-center gap-1.5 overflow-x-auto border border-cyan/50 bg-void/85 p-1.5 shadow-[0_0_18px_rgb(0_180_255/0.35)]">
          <button
            type="button"
            aria-pressed={index === null}
            onClick={() => setIndex(null)}
            className={`hud h-12 shrink-0 px-2.5 sm:h-16 sm:px-3 ${index === null ? "bg-cyan/20 text-cyan" : "text-mute"}`}
          >
            Model
          </button>
          {shots.map((item, i) => (
            <button
              key={item.src}
              type="button"
              aria-label={`${car.model} photo ${i + 1}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={`h-12 w-14 shrink-0 overflow-hidden border sm:h-16 sm:w-24 ${i === index ? "border-cyan shadow-[0_0_10px_var(--color-cyan)]" : "border-transparent opacity-80"}`}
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
