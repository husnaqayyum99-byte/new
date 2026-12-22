export function withVerifiedTls(connectionString: string, variableName: string): string {
  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    throw new Error(`${variableName} must be a valid PostgreSQL connection URL.`);
  }

  if (url.protocol !== 'postgres:' && url.protocol !== 'postgresql:') {
    throw new Error(`${variableName} must use the postgres or postgresql protocol.`);
  }

  url.searchParams.set('sslmode', 'verify-full');
  return url.toString();
}
