import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { cars } from '@/lib/cars'

export const PAGE_SIZE = 3
export const PAGES = Math.ceil(cars.length / PAGE_SIZE)

export const fleetSlice = createSlice({
  name: 'fleet',
  // previousId: the car that was selected before this one, so the 3D scene can animate it off the turntable.
  // shot: which photo fills the stage instead of the 3D model (null = the model).
  initialState: { selectedId: cars[3].id, previousId: null as string | null, page: 0, drawerOpen: false, shot: null as number | null },
  reducers: {
    select(state, action: PayloadAction<string>) {
      if (action.payload === state.selectedId) return
      state.previousId = state.selectedId
      state.selectedId = action.payload
      // Looking at photos stays on photos, starting from the new car's first one.
      if (state.shot !== null) state.shot = 0
    },
    showShot(state, action: PayloadAction<number | null>) {
      state.shot = action.payload
    },
    setDrawerOpen(state, action: PayloadAction<boolean>) {
      state.drawerOpen = action.payload
    },
    nextPage(state) {
      state.page = (state.page + 1) % PAGES
    },
  },
})

export const { select, nextPage, setDrawerOpen, showShot } = fleetSlice.actions
