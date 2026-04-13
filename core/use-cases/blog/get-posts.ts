// core/use-cases/blog/get-posts.ts
import type { PostRepository } from "@/core/ports/post-repository";

export async function getPostsUseCase(repo: PostRepository) {
  return await repo.findAll();
}
