import { baseApi, unwrapData } from './baseApi';

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminDashboard: build.query({ query: () => '/dashboard/admin', transformResponse: unwrapData, providesTags: ['Dashboard'] }),
    getEmployeeDashboard: build.query({
      query: () => '/dashboard/employee',
      transformResponse: unwrapData,
      providesTags: ['Dashboard'],
    }),
  }),
});

export const { useGetAdminDashboardQuery, useGetEmployeeDashboardQuery } = dashboardApi;
