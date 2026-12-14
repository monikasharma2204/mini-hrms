import { baseApi, unwrapData } from './baseApi';

export const employeesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getEmployees: build.query({
      query: (params) => ({ url: '/employees', params }),
      transformResponse: unwrapData,
      providesTags: (result) => [
        { type: 'Employee', id: 'LIST' },
        ...(result?.items ?? []).map((e) => ({ type: 'Employee', id: e._id })),
      ],
    }),
    getEmployeeOptions: build.query({
      query: () => '/employees/options',
      transformResponse: unwrapData,
      providesTags: [{ type: 'Employee', id: 'OPTIONS' }],
    }),
    createEmployee: build.mutation({
      query: (body) => ({ url: '/employees', method: 'POST', body }),
      invalidatesTags: ['Employee', 'Dashboard', 'Attendance'],
    }),
    updateEmployee: build.mutation({
      query: ({ id, ...body }) => ({ url: `/employees/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Employee', 'Dashboard', 'Attendance', 'Leave'],
    }),
    setEmployeeStatus: build.mutation({
      query: ({ id, status }) => ({ url: `/employees/${id}/status`, method: 'PATCH', body: { status } }),
      invalidatesTags: ['Employee', 'Dashboard', 'Attendance'],
    }),
    archiveEmployee: build.mutation({
      query: (id) => ({ url: `/employees/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Employee', 'Dashboard', 'Attendance'],
    }),
  }),
});

export const {
  useGetEmployeesQuery,
  useGetEmployeeOptionsQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useSetEmployeeStatusMutation,
  useArchiveEmployeeMutation,
} = employeesApi;
