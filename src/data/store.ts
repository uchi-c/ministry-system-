import { seedData } from "./seed";

// A single mutable in-memory store, seeded once. In a real deployment this file
// would be replaced by a database client — the API surface in api.ts is the only
// thing pages depend on, so the swap is isolated.
export const db = structuredClone(seedData);

export type DB = typeof db;
