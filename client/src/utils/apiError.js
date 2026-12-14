/** Turns an RTK Query error into a user-facing message. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.status === 'FETCH_ERROR') return 'Cannot reach the server. Check your connection and try again.';
  if (error.status === 'TIMEOUT_ERROR') return 'The server took too long to respond.';
  return error.data?.message || error.error || fallback;
}

/** Maps API validation details to { field: message } for inline form errors. */
export function getFieldErrors(error) {
  const list = error?.data?.errors;
  if (!Array.isArray(list)) return {};
  return list.reduce((acc, e) => (e.field && !acc[e.field] ? { ...acc, [e.field]: e.message } : acc), {});
}
