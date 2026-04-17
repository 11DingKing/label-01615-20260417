import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { TabItem } from '../types/tab';

interface TabState {
  tabs: TabItem[];
  activeKey: string;
}

const homeTab: TabItem = { key: '/dashboard', label: '首页', closable: false };

const initialState: TabState = {
  tabs: [homeTab],
  activeKey: '/dashboard',
};

const tabSlice = createSlice({
  name: 'tab',
  initialState,
  reducers: {
    addTab(state, action: PayloadAction<TabItem>) {
      const exists = state.tabs.find((t) => t.key === action.payload.key);
      if (!exists) {
        state.tabs.push(action.payload);
      }
      state.activeKey = action.payload.key;
    },
    removeTab(state, action: PayloadAction<string>) {
      const key = action.payload;
      if (key === '/dashboard') return; // 首页不可关闭
      const idx = state.tabs.findIndex((t) => t.key === key);
      if (idx === -1) return;
      state.tabs.splice(idx, 1);
      if (state.activeKey === key) {
        // 激活最近的标签
        const newIdx = Math.min(idx, state.tabs.length - 1);
        state.activeKey = state.tabs[newIdx]?.key || '/dashboard';
      }
    },
    setActiveTab(state, action: PayloadAction<string>) {
      state.activeKey = action.payload;
    },
    resetTabs(state) {
      state.tabs = [homeTab];
      state.activeKey = '/dashboard';
    },
  },
});

export const { addTab, removeTab, setActiveTab, resetTabs } = tabSlice.actions;
export default tabSlice.reducer;
