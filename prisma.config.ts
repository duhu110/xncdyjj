import { loadEnvConfig } from "@next/env";
import { defineConfig, env } from "prisma/config";

loadEnvConfig(process.cwd());

const schemaPath =
  process.env.PRISMA_SCHEMA_PATH?.trim() || "prisma/generated/schema.prisma";
const migrationsPath =
  process.env.PRISMA_MIGRATIONS_PATH?.trim() || "prisma/migrations";

export default defineConfig({
  schema: schemaPath,
  migrations: {
    path: migrationsPath,
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
