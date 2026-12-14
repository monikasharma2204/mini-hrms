import { baseApi, unwrapData } from './baseApi';

const clean = (params = {}) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

export const attendanceApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAttendance: build.query({
      query: (params) => ({ url: '/attendance', params: clean(params) }),
      transformResponse: unwrapData,
      providesTags: ['Attendance'],
    }),
    getDailyAttendance: build.query({
      query: (date) => ({ url: '/attendance/daily', params: clean({ date }) }),
      transformResponse: unwrapData,
      providesTags: ['Attendance'],
    }),
    getMyAttendance: build.query({
      query: (params) => ({ url: '/attendance/me', params: clean(params) }),
      transformResponse: unwrapData,
      providesTags: ['Attendance'],
    }),
    markAttendance: build.mutation({
      query: (body) => ({ url: '/attendance', method: 'POST', body }),
      invalidatesTags: ['Attendance', 'Dashboard'],
    }),
    updateAttendance: build.mutation({
      query: ({ id, ...body }) => ({ url: `/attendance/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Attendance', 'Dashboard'],
    }),
  }),
});

export const {
  useGetAttendanceQuery,
  useGetDailyAttendanceQuery,
  useGetMyAttendanceQuery,
  useMarkAttendanceMutation,
  useUpdateAttendanceMutation,
} = attendanceApi;
