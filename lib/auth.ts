import "server-only";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & { _bazardorMongo?: MongoClient };

function getDatabase() {
  const uri = process.env.MONGODB_URI;
  // Without a database BetterAuth keeps users in memory, which is only useful in development.
  if (!uri) return undefined;
  const client = (globalForMongo._bazardorMongo ??= new MongoClient(uri));
  return mongodbAdapter(client.db(process.env.MONGODB_DB || "bazardor"));
}

function getBaseURL() {
  const configured = process.env.BETTER_AUTH_URL;
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  // A localhost value copied from .env.local would make every login on Vercel fail.
  const isLocalOnVercel = vercelHost && configured?.includes("//localhost");
  if (configured && !isLocalOnVercel) return configured;
  // Left undefined locally so BetterAuth uses the origin of the request (any port works).
  return vercelHost ? `https://${vercelHost}` : undefined;
}

function getSocialProviders() {
  const env = process.env;
  const providers: BetterAuthOptions["socialProviders"] = {};
  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    providers.google = { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET };
  }
  if (env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET) {
    providers.github = { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET };
  }
  return providers;
}

/** Environment variables a production deployment cannot authenticate users without. */
export function getMissingAuthEnv() {
  if (process.env.NODE_ENV !== "production") return [];
  return ["BETTER_AUTH_SECRET", "MONGODB_URI"].filter((key) => !process.env[key]);
}

function createAuth() {
  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: getBaseURL(),
    trustedOrigins: process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : [],
    database: getDatabase(),
    emailAndPassword: { enabled: true, minPasswordLength: 6 },
    socialProviders: getSocialProviders(),
  });
}

let instance: ReturnType<typeof createAuth> | undefined;

/** Created on first request so `next build` does not need the auth secrets. */
export function getAuth() {
  return (instance ??= createAuth());
}
