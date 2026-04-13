import { describe, expect, test } from "bun:test";

import {
  buildMigrationName,
  parseModuleMigrationArgs,
} from "./prisma-migrate-module";

describe("Prisma module migration helper", () => {
  test("prefixes migration names with the module name", () => {
    expect(buildMigrationName("blog", "init-posts")).toBe("blog_init-posts");
  });

  test("normalizes whitespace and uppercase module arguments", () => {
    expect(buildMigrationName(" Blog ", " Add Posts ")).toBe("blog_add-posts");
  });

  test("parses module, migration name, and passthrough flags", () => {
    expect(
      parseModuleMigrationArgs(["blog", "init", "--create-only"]),
    ).toEqual({
      moduleName: "blog",
      migrationName: "blog_init",
      prismaArgs: ["migrate", "dev", "--name", "blog_init", "--create-only"],
    });
  });
});
