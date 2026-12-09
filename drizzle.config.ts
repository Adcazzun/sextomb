import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Schema operations must target the DATABASE_URL provided by the environment.
// Never point a production migration to localhost or commit a database password.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
