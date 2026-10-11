import { create } from 'zustand'
import { cars } from '../cars'

type FleetState = {
  idx: number
  openBrand: string | null
  setIdx: (idx: number) => void
  setOpenBrand: (openBrand: string | null) => void
}

export const useVariantEStore = create<FleetState>((set) => ({
  idx: 0,
  openBrand: cars[0].brand,
  setIdx: (idx) => set({ idx }),
  setOpenBrand: (openBrand) => set({ openBrand }),
}))
