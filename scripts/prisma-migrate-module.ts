import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

export type ParsedModuleMigrationArgs = {
  moduleName: string;
  migrationName: string;
  prismaArgs: string[];
};

function normalizeIdentifier(value: string, label: string) {
  const normalized = value.trim().toLowerCase().replace(/\s+/g, "-");

  if (!/^[a-z0-9][a-z0-9_-]*$/.test(normalized)) {
    throw new Error(
      `${label} must start with a letter or number and only contain letters, numbers, underscores, or hyphens.`,
    );
  }

  return normalized;
}

export function buildMigrationName(moduleName: string, name: string) {
  const normalizedModule = normalizeIdentifier(moduleName, "Module name");
  const normalizedName = normalizeIdentifier(name, "Migration name");

  return `${normalizedModule}_${normalizedName}`;
}

export function parseModuleMigrationArgs(
  args: string[],
): ParsedModuleMigrationArgs {
  const [moduleArg, nameArg, ...rest] = args;

  if (!moduleArg || !nameArg) {
    throw new Error(
      "Usage: bun run prisma:migrate:module <module> <migration-name> [prisma migrate dev flags]",
    );
  }

  const moduleName = normalizeIdentifier(moduleArg, "Module name");
  const migrationName = buildMigrationName(moduleName, nameArg);
  const passthroughArgs = rest[0] === "--" ? rest.slice(1) : rest;

  return {
    moduleName,
    migrationName,
    prismaArgs: [
      "migrate",
      "dev",
      "--name",
      migrationName,
      ...passthroughArgs,
    ],
  };
}

function run(command: string, args: string[], env: NodeJS.ProcessEnv) {
  const result = spawnSync(command, args, {
    env,
    shell: process.platform === "win32",
    stdio: "inherit",
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function main() {
  const parsed = parseModuleMigrationArgs(process.argv.slice(2));
  const moduleDir = join(process.cwd(), "prisma", "modules", parsed.moduleName);

  if (!existsSync(moduleDir)) {
    throw new Error(`Prisma module "${parsed.moduleName}" was not found.`);
  }

  const env = {
    ...process.env,
    PRISMA_MIGRATION_MODULE: parsed.moduleName,
  };

  run(process.execPath, ["run", "prisma:merge"], env);
  run(process.execPath, ["x", "prisma", ...parsed.prismaArgs], env);
}

if (import.meta.main) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
