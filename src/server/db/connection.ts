export function databaseUrl(value: string | undefined) {
  if (!value) return value;
  const url = new URL(value);
  // Supavisor transaction mode cannot retain Prisma prepared statements.
  if (url.hostname.endsWith('.pooler.supabase.com') && url.port === '6543') {
    url.searchParams.set('pgbouncer', 'true');
    if (!url.searchParams.has('connection_limit')) url.searchParams.set('connection_limit', '5');
  }
  return url.toString();
}
