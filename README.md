以下是根据你的要求（去除 `src/` 层，保持可拆分架构）整理的设计文档。

```markdown
# Next.js 全栈项目架构设计（可拆分版）

> 适用于：先用 Next.js 全栈快速迭代，未来可平滑拆分出独立后端服务

## 一、目录结构（无 src/ 层）
```

project/
├── app/ # Next.js App Router（核心路由）
│ ├── (frontend)/ # 前端页面（未来基本不变）
│ │ ├── page.tsx # 首页
│ │ └── dashboard/
│ │ └── page.tsx
│ ├── api/ # API 路由（未来变成薄代理层）
│ │ └── users/
│ │ └── route.ts
│ ├── layout.tsx
│ └── globals.css
│
├── core/ # ⭐ 核心业务逻辑（未来整体迁移）
│ ├── domain/ # 实体、值对象、业务规则
│ │ └── user.ts
│ ├── use-cases/ # 业务用例
│ │ └── create-user.ts
│ └── ports/ # 接口定义（依赖抽象）
│ └── user-repository.ts
│
├── adapters/ # 具体实现（未来可替换）
│ ├── db/ # 数据库实现
│ │ ├── prisma.ts # Prisma 客户端实例
│ │ └── user-repo.ts # PrismaUserRepository 实现
│ ├── cache/ # Redis 等缓存实现
│ └── email/ # 邮件发送实现
│
├── lib/ # 工具函数与配置（与业务无关）
│ ├── config.ts # 环境变量与运行时配置
│ ├── backend-client.ts # 未来拆分后调用后端 API 的客户端
│ └── utils/
│
├── proxy/ # ⭐ 路由守护（代理）模块拆分存放
│ ├── guards/
│ │ ├── auth.ts # 认证守卫
│ │ └── rate-limit.ts # 限流守卫
│ ├── rewrites/
│ │ └── ab-test.ts # A/B 测试重写
│ └── index.ts # 模块统一导出（可选）
│
├── proxy.ts # ⭐ Next.js 16+ 代理主入口（唯一）
│
├── prisma/ # 数据库 Schema（未来可复用）
│ └── schema.prisma
│
├── public/ # 静态资源
│
├── docker-compose.yml # 本地依赖（Postgres, Redis 等）
├── next.config.ts
├── package.json
└── tsconfig.json

````

---

## 二、核心分层原则

### 2.1 依赖倒置（业务逻辑不依赖具体框架）

```typescript
// core/ports/user-repository.ts（接口定义）
export interface UserRepository {
  create(data: { email: string; name: string }): Promise<User>
  findByEmail(email: string): Promise<User | null>
}

// adapters/db/user-repo.ts（具体实现）
import { PrismaClient } from '@prisma/client'
import type { UserRepository } from '@/core/ports/user-repository'

const prisma = new PrismaClient()

export class PrismaUserRepository implements UserRepository {
  async create(data: { email: string; name: string }) {
    const user = await prisma.user.create({ data })
    return user
  }
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } })
  }
}

// core/use-cases/create-user.ts（纯业务逻辑，不依赖 Next.js 或 Prisma）
import type { UserRepository } from '../ports/user-repository'

export async function createUserUseCase(
  repo: UserRepository,
  input: { email: string; name: string }
) {
  const existing = await repo.findByEmail(input.email)
  if (existing) throw new Error('Email already exists')
  return repo.create(input)
}
````

### 2.2 API 路由只做薄薄一层

```typescript
// app/api/users/route.ts（现在：调用本地 use-case）
import { createUserUseCase } from "@/core/use-cases/create-user";
import { PrismaUserRepository } from "@/adapters/db/user-repo";

export async function POST(req: Request) {
  const body = await req.json();
  const repo = new PrismaUserRepository();
  const result = await createUserUseCase(repo, body);
  return Response.json(result);
}
```

```typescript
// 未来拆分后，同样的 route.ts 变成转发层
import { callBackendAPI } from "@/lib/backend-client";

export async function POST(req: Request) {
  const body = await req.json();
  // 只是转发，业务逻辑在独立后端
  return await callBackendAPI("/users", body);
}
```

---

## 三、路由守护（Proxy）集中管理

### 3.1 主入口 `proxy.ts`

```typescript
// proxy.ts（项目根目录）
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authGuard } from "@/proxy/guards/auth";
import { rateLimitGuard } from "@/proxy/guards/rate-limit";
import { abTestRewrite } from "@/proxy/rewrites/ab-test";

export async function proxy(request: NextRequest) {
  // 1. 限流检查（轻量级）
  const rateLimitResponse = await rateLimitGuard(request);
  if (rateLimitResponse) return rateLimitResponse;

  // 2. A/B 测试重写（可能修改路径）
  const abTestResponse = abTestRewrite(request);
  if (abTestResponse) return abTestResponse;

  // 3. 认证守卫（可能跳转登录页）
  const authResponse = authGuard(request);
  if (authResponse) return authResponse;

  // 所有检查通过
  return NextResponse.next();
}

// 匹配所有非静态资源的路由
export const config = {
  matcher: [
    "/((?!_next/static|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

### 3.2 模块化的守卫示例

```typescript
// proxy/guards/auth.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function authGuard(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value;
  const isLoginPage = request.nextUrl.pathname === "/login";
  const isPublicPath = ["/", "/about"].includes(request.nextUrl.pathname);

  if (!token && !isPublicPath && !isLoginPage) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (token && isLoginPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return null; // 继续下一个守卫
}
```

```typescript
// proxy/guards/rate-limit.ts（简单示例，生产环境需配合 Redis）
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export async function rateLimitGuard(request: NextRequest) {
  const ip = request.ip || "anonymous";
  const now = Date.now();
  const windowMs = 60 * 1000; // 1分钟
  const limit = 100; // 每分钟最多100次请求

  const record = rateLimitMap.get(ip);
  if (record) {
    if (now > record.resetTime) {
      // 重置窗口
      rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
    } else if (record.count >= limit) {
      return new NextResponse("Too Many Requests", { status: 429 });
    } else {
      record.count++;
    }
  } else {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
  }

  return null; // 通过
}
```

---

## 四、为拆分预留的配置与切换逻辑

### 4.1 环境配置

```typescript
// lib/config.ts
export const config = {
  databaseUrl: process.env.DATABASE_URL || "",
  backendUrl: process.env.BACKEND_INTERNAL_URL || "",
  isBackendSplit: !!process.env.BACKEND_INTERNAL_URL,
};
```

### 4.2 运行时切换（在 API 路由或 Service 中使用）

```typescript
// lib/service-locator.ts
import { config } from "./config";
import type { UserRepository } from "@/core/ports/user-repository";
import { PrismaUserRepository } from "@/adapters/db/user-repo";
import { RemoteUserRepository } from "@/adapters/http/remote-user-repo"; // 未来实现

export function getUserRepository(): UserRepository {
  if (config.isBackendSplit) {
    return new RemoteUserRepository(config.backendUrl);
  }
  return new PrismaUserRepository();
}
```

---

## 五、未来拆分时的零停机迁移步骤

| 阶段      | 操作                                                                                          | 风险控制                       |
| --------- | --------------------------------------------------------------------------------------------- | ------------------------------ |
| **第1步** | 将 `core/` 目录复制到新后端项目，新后端实现 HTTP API                                          | 无流量切换，仅代码复制         |
| **第2步** | 在 Next 中实现 `RemoteUserRepository`，开启双写对比模式（同时调用本地和远程，仅日志记录差异） | 验证新后端正确性，不影响用户   |
| **第3步** | 设置 `BACKEND_INTERNAL_URL` 环境变量，切换到远程后端                                          | 保留 fallback 机制，可快速回滚 |
| **第4步** | 删除 `adapters/db/` 和 `core/`（可选保留一段时间）                                            | 拆分完成                       |

---

## 六、关键注意事项

1. **业务逻辑绝不放 `app/api/`**：API 路由只做参数解析和调用 use-case。
2. **`proxy.ts` 保持轻量**：不做慢操作（数据获取、复杂计算），适合快速检查与转发。
3. **Repository 模式是核心**：它是未来拆分时改动最小的边界。
4. **环境变量切换是安全阀**：`isBackendSplit` 让你随时切回本地模式。

---

## 七、总结

> **写代码时，像明天就要拆分一样去组织；部署时，像永远不需要拆分一样去享受全栈的便利。**

这套架构让你：

- ✅ 现在：单一仓库，快速迭代，全栈开发
- ✅ 未来：平滑拆分，业务逻辑整体迁移，前端几乎无感
- ✅ 始终：路由守护集中管理，代码清晰可维护

```

这份文档已经完全去除了 `src/` 层，你可以直接放在项目根目录作为架构参考。如果需要针对某个具体模块（比如 `RemoteUserRepository` 的实现模板）补充更多代码示例，随时告诉我。
```
