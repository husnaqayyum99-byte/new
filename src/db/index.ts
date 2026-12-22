import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';
import { withVerifiedTls } from './connection-url.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

const hasDatabaseConfig = () =>
  Boolean(process.env['DATABASE_URL']?.trim() || process.env['SQL_HOST']?.trim());

export const isDatabaseConfigured = hasDatabaseConfig();

export const createPool = (): Pool | null => {
  if (!hasDatabaseConfig()) {
    return null;
  }
  if (!global._postgresPool) {
    const databaseUrl = process.env['DATABASE_URL']?.trim();
    global._postgresPool = new Pool({
      ...(databaseUrl
        ? { connectionString: withVerifiedTls(databaseUrl, 'DATABASE_URL') }
        : {
            host: process.env['SQL_HOST'],
            user: process.env['SQL_USER'],
            password: process.env['SQL_PASSWORD'],
            database: process.env['SQL_DB_NAME'],
          }),
      max: 10,
      connectionTimeoutMillis: 15000,
    });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

let db: NodePgDatabase<typeof schema>;
try {
  const pool = createPool();
  if (!pool) {
    throw new Error('No database environment variables configured.');
  }
  db = drizzle(pool, { schema });
} catch (err) {
  console.warn(
    '[AI Studio] Database not connected — using in-memory fallback.',
    err instanceof Error ? err.message : '',
  );
  const noOp = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async (d: { data?: unknown }) => d?.data ?? {},
    update: async (d: { data?: unknown }) => d?.data ?? {},
    delete: async () => ({}),
  };
  db = new Proxy(
    {},
    {
      get: (_, prop) =>
        prop === 'query' ? new Proxy({}, { get: () => noOp }) : async () => [],
    },
  ) as NodePgDatabase<typeof schema>;
}

export { db };
