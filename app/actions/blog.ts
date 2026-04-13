// app/actions/blog.ts
"use server";

import { PrismaPostRepository } from "@/adapters/db/repositories/blog/post-repo";
import { getPostsUseCase } from "@/core/use-cases/blog/get-posts";
import { createPostUseCase } from "@/core/use-cases/blog/create-post";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const postRepo = new PrismaPostRepository();

// 验证 schema
const CreatePostSchema = z.object({
  title: z.string().min(3, "标题至少3个字符"),
  content: z.string().min(10, "内容至少10个字符"),
  authorId: z.string().min(1, "作者ID不能为空"),
});

export type CreatePostState = {
  errors?: {
    title?: string[];
    content?: string[];
    authorId?: string[];
    _form?: string;
  };
  success?: boolean;
};

export async function createPostAction(
  prevState: CreatePostState,
  formData: FormData,
): Promise<CreatePostState> {
  const rawData = {
    title: formData.get("title") as string,
    content: formData.get("content") as string,
    authorId: formData.get("authorId") as string,
  };

  const validated = CreatePostSchema.safeParse(rawData);

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      success: false,
    };
  }

  const result = await createPostUseCase(postRepo, {
    ...validated.data,
    status: "PUBLISHED", // 直接发布，暂不设草稿
  });

  if (!result.success) {
    return {
      errors: { _form: result.error },
      success: false,
    };
  }

  revalidatePath("/blog");
  return { success: true };
}

export async function getPostsAction() {
  return await getPostsUseCase(postRepo);
}
