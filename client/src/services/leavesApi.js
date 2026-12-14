import { baseApi, unwrapData } from './baseApi';

const clean = (params = {}) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

export const leavesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getLeaves: build.query({
      query: (params) => ({ url: '/leaves', params: clean(params) }),
      transformResponse: unwrapData,
      providesTags: ['Leave'],
    }),
    applyLeave: build.mutation({
      query: (body) => ({ url: '/leaves', method: 'POST', body }),
      invalidatesTags: ['Leave', 'Dashboard'],
    }),
    reviewLeave: build.mutation({
      query: ({ id, ...body }) => ({ url: `/leaves/${id}/review`, method: 'PATCH', body }),
      invalidatesTags: ['Leave', 'Dashboard'],
    }),
  }),
});

export const { useGetLeavesQuery, useApplyLeaveMutation, useReviewLeaveMutation } = leavesApi;
