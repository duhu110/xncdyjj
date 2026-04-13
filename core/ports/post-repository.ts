// core/ports/post-repository.ts
import type { PostStatus } from "@/prisma/client/client";

export interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  views: number;
  authorId: string;
  categoryId: number | null;
  status: PostStatus;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePostInput {
  title: string;
  slug?: string; // 可选，不提供则自动生成
  content: string;
  excerpt?: string | null;
  authorId: string;
  categoryId?: number | null;
  status?: PostStatus; // 可选，默认 DRAFT
  publishedAt?: Date | null;
}

export interface UpdatePostInput {
  title?: string;
  content?: string;
  excerpt?: string | null;
  status?: PostStatus;
  categoryId?: number | null;
  publishedAt?: Date | null;
}

export interface PostRepository {
  create(data: CreatePostInput): Promise<Post>;
  findAll(): Promise<Post[]>;
  findById(id: number): Promise<Post | null>;
  findBySlug(slug: string): Promise<Post | null>;
  update(id: number, data: UpdatePostInput): Promise<Post>;
  delete(id: number): Promise<void>;
  publish(id: number): Promise<Post>;
}
