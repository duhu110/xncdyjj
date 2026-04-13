// app/blog/page.tsx
import { getPostsAction } from "@/app/actions/blog";
import { CreatePostForm } from "./_components/create-post-form";

export default async function BlogPage() {
  const posts = await getPostsAction();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">博客列表</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">发布新文章</h2>
          <CreatePostForm />
        </div>

        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">
            已有文章 ({posts.length})
          </h2>
          {posts.length === 0 ? (
            <p className="text-gray-500">暂无文章，发布第一篇吧！</p>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <div key={post.id} className="border-b pb-3">
                  <h3 className="font-medium text-lg">{post.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {post.content?.substring(0, 100)}...
                  </p>
                  <div className="text-xs text-gray-400 mt-2">
                    作者ID: {post.authorId} | 发布时间:{" "}
                    {post.publishedAt
                      ? new Date(post.publishedAt).toLocaleDateString()
                      : "未发布"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
