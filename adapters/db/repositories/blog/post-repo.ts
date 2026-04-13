// adapters/db/repositories/blog/post-repo.ts
import { prisma } from "../../prisma";
import { PostStatus } from "../../prisma"; // 从你的 client 路径导入枚举
import type {
  Post,
  CreatePostInput,
  UpdatePostInput,
  PostRepository,
} from "@/core/ports/post-repository";

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 100);
}

export class PrismaPostRepository implements PostRepository {
  async create(data: CreatePostInput): Promise<Post> {
    const slug = data.slug || generateSlug(data.title);

    const post = await prisma.post.create({
      data: {
        title: data.title,
        slug,
        content: data.content,
        excerpt: data.excerpt ?? null,
        authorId: data.authorId,
        categoryId: data.categoryId ?? null,
        status: data.status ?? PostStatus.DRAFT,
        publishedAt: data.publishedAt ?? null,
      },
    });
    return post as Post;
  }

  async findAll(): Promise<Post[]> {
    const posts = await prisma.post.findMany({
      orderBy: { createdAt: "desc" },
    });
    return posts as Post[];
  }

  async findById(id: number): Promise<Post | null> {
    const post = await prisma.post.findUnique({
      where: { id },
    });
    return post as Post | null;
  }

  async findBySlug(slug: string): Promise<Post | null> {
    const post = await prisma.post.findUnique({
      where: { slug },
    });
    return post as Post | null;
  }

  async update(id: number, data: UpdatePostInput): Promise<Post> {
    const post = await prisma.post.update({
      where: { id },
      data: {
        title: data.title,
        content: data.content,
        excerpt: data.excerpt,
        status: data.status,
        categoryId: data.categoryId,
        publishedAt: data.publishedAt,
      },
    });
    return post as Post;
  }

  async delete(id: number): Promise<void> {
    await prisma.post.delete({ where: { id } });
  }

  async publish(id: number): Promise<Post> {
    const post = await prisma.post.update({
      where: { id },
      data: {
        status: PostStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });
    return post as Post;
  }
}
