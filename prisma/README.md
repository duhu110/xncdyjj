# Prisma 开发配置说明

本文档记录当前开发态的 Prisma 使用方式，目标是让后续新增业务模块时，可以快速落地 schema、迁移和客户端生成。

## 当前约定

- Prisma 版本：`7.7.0`
- 开发数据库：SQLite
- 数据库文件：`prisma/dev.db`
- 数据库连接：从项目根目录 `.env` / `.env.local` 的 `DATABASE_URL` 读取
- 模块 schema 源文件：`prisma/modules/**`
- 合并后的 Prisma schema：`prisma/generated/schema.prisma`
- 迁移目录：`prisma/migrations`
- Prisma Client 输出：`prisma/client`

`.env.local` 示例：

```env
DATABASE_URL="file:./prisma/dev.db"
```

## 目录结构

```txt
prisma/
├── base/
│   └── datasource.prisma          # datasource provider 和 generator 配置
├── generated/
│   └── schema.prisma              # 自动合并生成，不手动修改
├── client/
│   └── client.ts                  # Prisma Client 生成产物，不手动修改
├── migrations/
│   ├── README.md                  # 迁移目录约定
│   └── *_<module>_<name>/
│       └── migration.sql
├── modules/
│   ├── auth/
│   │   └── models/
│   │       └── user.prisma
│   └── blog/
│       ├── enums/
│       ├── models/
│       └── relations/
├── index.ts                       # schema 合并脚本
└── dev.db                         # 本地 SQLite 数据库文件，git 忽略
```

## Prisma 7 配置方式

Prisma 7 不再允许在 `schema.prisma` 的 datasource 中配置 `url`。当前项目采用：

- `prisma/base/datasource.prisma` 只保留 `provider = "sqlite"`。
- `prisma/base/datasource.prisma` 将 Prisma Client 输出到 `prisma/client`。
- `prisma.config.ts` 负责读取 `DATABASE_URL` 并配置 `migrations.path`。
- `@next/env` 用于让 Prisma CLI 在 Next 运行时之外也能加载 `.env*`。
- 应用运行时通过 `@prisma/adapter-better-sqlite3` 创建 SQLite driver adapter。
- Blog 模块只保存 `authorId` 字符串，不维护到 `auth.User` 的数据库外键。

不要在模块 schema 中添加新的 `datasource` 或 `generator`。这些只放在 `prisma/base/datasource.prisma`。

## 常用命令

`package.json` 只保留高频脚本，避免命令列表过长。低频命令直接手动运行。

```bash
# 合并模块 schema 到 prisma/generated/schema.prisma
bun run prisma:merge

# 校验合并后的 schema
bun run prisma:validate

# 生成 Prisma Client
bun run prisma:generate

# 创建并应用普通迁移
bun run prisma:migrate -- --name <name>

# 打开 Prisma Studio
bun run prisma:studio

# 测试本地数据库连接和写入清理
bun run scripts/test-db.ts
```

低频命令：

```bash
# 创建并应用模块迁移，推荐
bun run scripts/prisma-migrate-module.ts <module> <name>

# 只创建迁移文件，不应用到数据库
bun run scripts/prisma-migrate-module.ts <module> <name> -- --create-only

# 查看迁移状态
bun run prisma:merge && bunx prisma migrate status

# 生产或部署环境应用迁移
bun run prisma:merge && bunx prisma migrate deploy

# 重置本地数据库
bun run prisma:merge && bunx prisma migrate reset
```

示例：

```bash
bun run scripts/prisma-migrate-module.ts blog add-post-summary
```

会创建类似下面的迁移目录：

```txt
prisma/migrations/20260413015352_blog_add-post-summary/migration.sql
```

## 为什么迁移目录不按模块拆分

Prisma Migrate 使用数据库级别的 `_prisma_migrations` 表记录迁移历史。这个历史是整库维度，不是模块维度。

因此当前项目保留单一迁移目录 `prisma/migrations`，并通过迁移名称前缀区分模块：

```txt
auth_init-users
blog_add-posts
blog_add-tags
```

不要为每个模块创建独立 migrations 目录。多个迁移目录会让 shadow database 和 drift 检测无法完整看到全库历史，后续容易出现迁移漂移误判。

## 新增模块落地流程

以新增 `shop` 模块为例。

1. 新建模块目录：

```txt
prisma/modules/shop/
├── enums/
├── models/
└── relations/
```

2. 按职责拆分 schema 文件：

```txt
prisma/modules/shop/enums/order-status.prisma
prisma/modules/shop/models/product.prisma
prisma/modules/shop/models/order.prisma
prisma/modules/shop/relations/order-item.prisma
```

3. 编写模型时只写模型、枚举和关系，不写 datasource/generator。

```prisma
// prisma/modules/shop/models/product.prisma
model Product {
  id        Int      @id @default(autoincrement())
  name      String
  slug      String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("products")
}
```

4. 合并并校验：

```bash
bun run prisma:validate
```

5. 创建模块迁移：

```bash
bun run prisma:migrate:module shop init-products
```

6. 生成客户端并使用：

```bash
bun run prisma:generate
```

应用侧统一从 `adapters/db/prisma.ts` 导出的 `prisma` 实例访问数据库，不直接在业务代码里 new `PrismaClient`。

如果确实需要引用 Prisma 类型或枚举，优先从 `adapters/db/prisma.ts` 暴露统一入口；不要在业务代码里散落引用 `prisma/client/client`。

## 文件排序规则

`prisma/index.ts` 合并模块时按以下优先级排序：

1. `enums/`
2. `models/`
3. `relations/`
4. 其他 `.prisma` 文件

同一优先级内按路径排序。这个规则用于减少枚举、模型、关系互相引用时的可读性混乱。

## 开发注意事项

- `prisma/generated/schema.prisma` 是自动生成文件，不手动修改。
- `prisma/client` 是 Prisma Client 生成产物，不手动修改。
- `prisma/dev.db` 是本地开发数据库文件，不提交。
- 新模块必须通过 `bun run prisma:validate` 校验后再创建迁移。
- 修改 schema 后，先创建 migration，再提交模块 schema 和 migration SQL。
- 不使用 `prisma db push` 作为常规开发流程；它不会生成迁移历史，只适合一次性临时同步。
- 如果本地数据库状态混乱，优先使用 `bun run prisma:migrate:status` 查看，再决定是否 `bun run prisma:reset`。

## 当前已初始化内容

当前开发库 `prisma/dev.db` 已通过初始迁移创建，迁移名称为：

```txt
20260413015352_auth_blog_init
```

当前表：

```txt
_prisma_migrations
users
categories
posts
comments
tags
tag_on_posts
```
