import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, sep } from "node:path";

const BASE_FILE = join(__dirname, "base", "datasource.prisma");
const MODULES_DIR = join(__dirname, "modules");
const OUTPUT_FILE = join(__dirname, "generated", "schema.prisma");

function normalizePath(path: string) {
  return path.replaceAll(sep, "/");
}

function getAllPrismaFiles(dir: string): string[] {
  if (!existsSync(dir)) {
    return [];
  }

  const files: string[] = [];

  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);

    if (stat.isDirectory()) {
      files.push(...getAllPrismaFiles(fullPath));
      continue;
    }

    if (stat.isFile() && entry.endsWith(".prisma")) {
      files.push(fullPath);
    }
  }

  return files;
}

function getPrismaFilePriority(file: string) {
  const normalized = normalizePath(file);

  if (normalized.includes("/enums/")) return 0;
  if (normalized.includes("/models/")) return 1;
  if (normalized.includes("/relations/")) return 2;

  return 3;
}

function addSection(sections: string[], title: string, content: string) {
  sections.push("// ============================================");
  sections.push(`// ${title}`);
  sections.push("// ============================================");
  sections.push(content.trimEnd());
  sections.push("");
}

async function mergeSchemas() {
  const sections: string[] = [];

  if (existsSync(BASE_FILE)) {
    addSection(
      sections,
      "基础配置（自动生成，请勿手动编辑）",
      readFileSync(BASE_FILE, "utf-8"),
    );
  }

  const moduleFiles = getAllPrismaFiles(MODULES_DIR);
  const sortedFiles = moduleFiles.sort((a, b) => {
    const priority = getPrismaFilePriority(a) - getPrismaFilePriority(b);

    if (priority !== 0) {
      return priority;
    }

    return normalizePath(a).localeCompare(normalizePath(b));
  });

  for (const file of sortedFiles) {
    const relativePath = normalizePath(relative(__dirname, file));
    addSection(
      sections,
      `模块: ${relativePath}`,
      readFileSync(file, "utf-8"),
    );
  }

  mkdirSync(dirname(OUTPUT_FILE), { recursive: true });
  writeFileSync(OUTPUT_FILE, sections.join("\n"), "utf-8");
  console.log(`Schema merged into: ${OUTPUT_FILE}`);
}

mergeSchemas().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
