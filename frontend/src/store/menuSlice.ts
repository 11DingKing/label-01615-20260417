import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { MenuItem } from '../types/menu';

interface MenuState {
  menus: MenuItem[];
  routesLoaded: boolean;
}

const initialState: MenuState = {
  menus: [],
  routesLoaded: false,
};

const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    setMenus(state, action: PayloadAction<MenuItem[]>) {
      state.menus = action.payload;
      state.routesLoaded = true;
    },
    clearMenus(state) {
      state.menus = [];
      state.routesLoaded = false;
    },
  },
});

export const { setMenus, clearMenus } = menuSlice.actions;
export default menuSlice.reducer;
