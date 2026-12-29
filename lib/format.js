const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const newsDate = (iso) => (iso ? fmt.format(new Date(iso)) : '');
