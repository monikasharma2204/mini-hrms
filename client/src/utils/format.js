const dateFmt = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
const shortFmt = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', timeZone: 'UTC' });
const weekdayFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', timeZone: 'UTC' });

// Calendar dates come from the API as UTC-midnight ISO strings, so format them in UTC.
export const formatDate = (value) => (value ? dateFmt.format(new Date(value)) : '—');
export const formatShortDate = (value) => (value ? shortFmt.format(new Date(value)) : '—');
export const formatWeekday = (value) => (value ? weekdayFmt.format(new Date(value)) : '');

export const toInputDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

/** Today's date (YYYY-MM-DD) in the business timezone. */
export const todayInput = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export const daysBetween = (start, end) => Math.round((new Date(end) - new Date(start)) / 86400000) + 1;

export const titleCase = (s = '') => s.charAt(0) + s.slice(1).toLowerCase();

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
