import { sessionEnded, sessionStarted } from '../features/auth/authSlice';
import { baseApi, unwrapData } from './baseApi';

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    me: build.query({
      query: () => '/auth/me',
      transformResponse: unwrapData,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(data.user ? sessionStarted(data) : sessionEnded());
        } catch {
          dispatch(sessionEnded());
        }
      },
    }),
    login: build.mutation({
      query: (credentials) => ({ url: '/auth/login', method: 'POST', body: credentials }),
      transformResponse: unwrapData,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(baseApi.util.resetApiState()); // never show a previous user's cached data
          dispatch(sessionStarted(data));
        } catch {
          /* error is shown by the login form */
        }
      },
    }),
    signup: build.mutation({
      query: (body) => ({ url: '/auth/signup', method: 'POST', body }),
      transformResponse: unwrapData,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(baseApi.util.resetApiState());
          dispatch(sessionStarted(data));
        } catch {
          /* error is shown by the signup form */
        }
      },
    }),
    logout: build.mutation({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(sessionEnded());
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
  }),
});

export const { useMeQuery, useLoginMutation, useSignupMutation, useLogoutMutation } = authApi;
