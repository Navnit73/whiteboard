import { MongoClient } from "mongodb";
import { env } from "@/lib/env";

// Reuse one client across hot reloads in development and across modules in production.
const globalForMongo = globalThis as typeof globalThis & { __mongo?: MongoClient };

export const mongo = (globalForMongo.__mongo ??= new MongoClient(env.MONGODB_URI, { appName: "whiteboard" }));
export const db = mongo.db();
