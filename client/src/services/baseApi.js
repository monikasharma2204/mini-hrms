import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_BASE_URL } from '../config/env';
import { sessionEnded } from '../features/auth/authSlice';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: 'include', // send the HTTP-only auth cookie
  timeout: 30000,
  prepareHeaders: (headers, { getState }) => {
    const csrf = getState().auth.csrfToken;
    if (csrf) headers.set('X-CSRF-Token', csrf);
    return headers;
  },
});

/** If any request comes back 401 (expired/invalid session) we end the client session. */
const baseQueryWithSession = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  const url = typeof args === 'string' ? args : args.url;
  if (result.error?.status === 401 && !url.startsWith('/auth/')) {
    api.dispatch(sessionEnded());
    api.dispatch(baseApi.util.resetApiState());
  }
  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithSession,
  tagTypes: ['Employee', 'Attendance', 'Leave', 'Dashboard'],
  endpoints: () => ({}),
});

/** Unwraps the API's { success, data } envelope. */
export const unwrapData = (response) => response.data;
