// core/use-cases/blog/create-post.ts
import type {
  PostRepository,
  CreatePostInput,
  Post,
} from "@/core/ports/post-repository";

export async function createPostUseCase(
  repo: PostRepository,
  input: CreatePostInput,
): Promise<{ success: boolean; data?: Post; error?: string }> {
  // 验证
  const errors: string[] = [];

  if (!input.title || input.title.trim().length < 3) {
    errors.push("标题至少需要3个字符");
  }

  if (!input.content || input.content.trim().length < 10) {
    errors.push("内容至少需要10个字符");
  }

  if (!input.authorId || input.authorId.trim().length === 0) {
    errors.push("作者ID不能为空");
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join("；") };
  }

  try {
    const post = await repo.create({
      ...input,
      title: input.title.trim(),
      content: input.content.trim(),
    });
    return { success: true, data: post };
  } catch (error: unknown) {
    console.error("Create post error:", error);
    const errorMessage = error instanceof Error ? error.message : "未知错误";
    return { success: false, error: `创建文章失败：${errorMessage}` };
  }
}
