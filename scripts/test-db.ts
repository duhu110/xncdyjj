import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { loadEnvConfig } from "@next/env";

const isBunRuntime = "Bun" in globalThis;
const isNodeChild = process.env.TEST_DB_NODE_RUNTIME === "1";

if (isBunRuntime && !isNodeChild) {
  const result = spawnSync("tsx", [fileURLToPath(import.meta.url)], {
    env: {
      ...process.env,
      TEST_DB_NODE_RUNTIME: "1",
    },
    shell: process.platform === "win32",
    stdio: "inherit",
  });

  if (result.error) {
    throw result.error;
  }

  process.exit(result.status ?? 1);
}

loadEnvConfig(process.cwd());

async function main() {
  const { prisma } = await import("../adapters/db/prisma");
  const testId = Date.now();
  const testAuthorId = `test_user_${testId}`;

  console.log("🔌 测试数据库连接...");

  // 1. 测试查询（统计文章数量）
  const postCount = await prisma.post.count();
  console.log(`✅ 数据库连接成功，当前文章数量: ${postCount}`);

  // 2. 测试创建一条记录
  console.log("\n📝 创建测试文章...");
  const testPost = await prisma.post.create({
    data: {
      title: "测试文章",
      slug: "test-post-" + testId,
      content: "这是一篇测试文章的内容",
      authorId: testAuthorId,
      status: "DRAFT",
    },
  });
  console.log("✅ 创建成功:", {
    id: testPost.id,
    title: testPost.title,
    slug: testPost.slug,
  });

  // 3. 清理测试数据
  console.log("\n🗑️ 清理测试数据...");
  await prisma.post.delete({ where: { id: testPost.id } });
  console.log("✅ 清理完成");

  await prisma.$disconnect();
}

main()
  .catch((e) => {
    console.error("❌ 测试失败:", e);
    process.exit(1);
  });
