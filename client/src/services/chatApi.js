import { baseApi, unwrapData } from './baseApi';

export const chatApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    sendChatMessage: build.mutation({
      query: (body) => ({ url: '/chat', method: 'POST', body }),
      transformResponse: unwrapData,
    }),
  }),
});

export const { useSendChatMessageMutation } = chatApi;
