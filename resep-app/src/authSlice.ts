import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from './api';

export type AuthState = {
  ready: boolean;
  token: string | null;
  user: User | null;
  guest: boolean;
};

const initialState: AuthState = { ready: false, token: null, user: null, guest: false };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn(state, action: PayloadAction<{ token: string; user: User }>) {
      state.ready = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.guest = false;
    },
    signedOut() {
      return { ready: true, token: null, user: null, guest: false };
    },
    guestEntered(state) {
      state.ready = true;
      state.token = null;
      state.user = null;
      state.guest = true;
    },
    guestExited() {
      return { ready: true, token: null, user: null, guest: false };
    },
  },
});

export const { signedIn, signedOut, guestEntered, guestExited } = authSlice.actions;
export default authSlice.reducer;
