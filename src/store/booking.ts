import { create } from 'zustand'
import { cars, localDate, locations } from '../cars'

export type Step = 'fleet' | 'details' | 'checkout'

export type Booking = {
  ref: string
  name: string
  email: string
}

type BookingState = {
  step: Step
  carId: string
  location: string
  pickup: string
  dropoff: string
  extraIds: string[]
  booking: Booking | null
  autoRotate: boolean
  setStep: (step: Step) => void
  setLocation: (location: string) => void
  setPickup: (pickup: string) => void
  setDropoff: (dropoff: string) => void
  setExtra: (id: string, on: boolean) => void
  pickCar: (id: string) => void
  confirmBooking: (name: string, email: string) => void
  startOver: () => void
  toggleAutoRotate: () => void
}

export const useBookingStore = create<BookingState>((set, get) => ({
  step: 'fleet',
  carId: cars[0].id,
  location: locations[0],
  pickup: localDate(1),
  dropoff: localDate(4),
  extraIds: [],
  booking: null,
  autoRotate: true,
  setStep: (step) => set({ step }),
  setLocation: (location) => set({ location }),
  setPickup: (pickup) => set({ pickup }),
  setDropoff: (dropoff) => set({ dropoff }),
  setExtra: (id, on) => {
    const extraIds = get().extraIds
    set({ extraIds: on ? [...extraIds, id] : extraIds.filter((existing) => existing !== id) })
  },
  pickCar: (id) => set({ carId: id, step: 'details' }),
  confirmBooking: (name, email) =>
    set({
      booking: { ref: crypto.randomUUID().slice(0, 8).toUpperCase(), name, email },
    }),
  startOver: () => set({ extraIds: [], booking: null, step: 'fleet' }),
  toggleAutoRotate: () => set({ autoRotate: !get().autoRotate }),
}))
