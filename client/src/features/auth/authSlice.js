import { createSlice } from '@reduxjs/toolkit';

/**
 * Client-side session state. The JWT itself lives in an HTTP-only cookie the JS cannot read;
 * here we keep only the signed-in user's public profile and the CSRF token that must be echoed
 * on state-changing requests. Server data (employees, leaves, ...) lives in the RTK Query cache.
 */
const initialState = { user: null, csrfToken: null, initialized: false };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionStarted(state, { payload }) {
      state.user = payload.user;
      state.csrfToken = payload.csrfToken;
      state.initialized = true;
    },
    sessionEnded(state) {
      state.user = null;
      state.csrfToken = null;
      state.initialized = true;
    },
  },
});

export const { sessionStarted, sessionEnded } = authSlice.actions;
export const selectAuth = (state) => state.auth;
export const selectCurrentUser = (state) => state.auth.user;
export default authSlice.reducer;
