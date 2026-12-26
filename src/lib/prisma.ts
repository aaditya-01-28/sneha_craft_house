import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type D1DatabaseLike = ConstructorParameters<typeof PrismaD1>[0];

const globalForPrisma = globalThis as unknown as {
  localPrisma: PrismaClient | undefined;
};

function getD1Binding(): D1DatabaseLike | null {
  try {
    const ctx = getCloudflareContext();
    const db = (ctx?.env as { DB?: D1DatabaseLike } | undefined)?.DB;
    return db ?? null;
  } catch {
    // Outside Cloudflare request context (e.g., local `npm run dev`, tests, build-time)
    return null;
  }
}

function getClient(): PrismaClient {
  const d1 = getD1Binding();
  if (d1) {
    const adapter = new PrismaD1(d1);
    const client = new PrismaClient({ adapter });

    // Wrap interactive $transaction on D1 so callback-style transactions execute
    // cleanly without throwing (D1 does not support multi-roundtrip BEGIN/COMMIT).
    const origTransaction = client.$transaction.bind(client);
    const wrapped = new Proxy(client, {
      get(target, prop, receiver) {
        if (prop === "$transaction") {
          return (arg: unknown, options?: unknown) => {
            if (typeof arg === "function") {
              return (arg as (tx: PrismaClient) => unknown)(target);
            }
            return (origTransaction as (a: unknown, o?: unknown) => unknown)(arg, options);
          };
        }
        const value = Reflect.get(target, prop, receiver);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
    return wrapped;
  }

  if (!globalForPrisma.localPrisma) {
    globalForPrisma.localPrisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
  return globalForPrisma.localPrisma;
}

/**
 * Request-aware Prisma client proxy:
 * - On Cloudflare Workers: binds per-request to `env.DB` via `@prisma/adapter-d1`.
 * - Locally (`next dev`, `tsx` tests, CLI scripts): uses standard SQLite `DATABASE_URL`.
 */
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
