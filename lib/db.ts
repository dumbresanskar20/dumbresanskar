import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";
function createClient() {
  const u = new URL(process.env.DATABASE_URL || "mysql://localhost/portfolio");
  if (u.protocol !== "mysql:") throw Error("A MySQL DATABASE_URL is required");
  const secure = !["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
  const adapter = new PrismaMariaDb({
    host: u.hostname,
    port: Number(u.port || 3306),
    database: decodeURIComponent(u.pathname.slice(1)),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    connectionLimit: Number(process.env.DATABASE_POOL_SIZE || 3),
    ssl: secure
      ? {
          rejectUnauthorized: true,
          ca: process.env.MYSQL_CA?.replace(/\\n/g, "\n").trim() || undefined,
        }
      : undefined,
    allowPublicKeyRetrieval: !secure,
    connectTimeout: 6000,
    acquireTimeout: 10000,
  });
  return new PrismaClient({ adapter });
}
const state = globalThis as unknown as { db?: PrismaClient };
export const db = (state.db ??= createClient());
