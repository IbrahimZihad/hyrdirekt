import { rmSync } from "node:fs";
import path from "node:path";

const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "hyrdirekt.db");

for (const suffix of ["", "-wal", "-shm"]) {
  try {
    rmSync(`${file}${suffix}`, { force: true });
    console.log(`Removed ${file}${suffix}`);
  } catch (error) {
    console.error(`Could not remove ${file}${suffix}:`, error.message);
  }
}

console.log("Database reset. It will be re-created and seeded on the next request (npm run dev).");
