// app/blog/create-post-form.tsx
"use client";

import { useActionState } from "react"; // ✅ 改为 useActionState
import { createPostAction, type CreatePostState } from "@/app/actions/blog";

const initialState: CreatePostState = {
  success: false,
};

export function CreatePostForm() {
  const [state, formAction] = useActionState(createPostAction, initialState); // ✅ 使用新名称

  if (state.success) {
    return (
      <div className="bg-green-50 border border-green-200 rounded p-4">
        <p className="text-green-700">✓ 文章发布成功！</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 text-sm text-green-600 hover:text-green-800"
        >
          继续发布
        </button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium mb-1">
          标题 *
        </label>
        <input
          type="text"
          id="title"
          name="title"
          className="w-full border rounded px-3 py-2"
          placeholder="文章标题"
        />
        {state.errors?.title && (
          <p className="text-red-500 text-xs mt-1">{state.errors.title[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="content" className="block text-sm font-medium mb-1">
          内容 *
        </label>
        <textarea
          id="content"
          name="content"
          rows={5}
          className="w-full border rounded px-3 py-2"
          placeholder="文章内容..."
        />
        {state.errors?.content && (
          <p className="text-red-500 text-xs mt-1">{state.errors.content[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="authorId" className="block text-sm font-medium mb-1">
          作者ID *
        </label>
        <input
          type="text"
          id="authorId"
          name="authorId"
          className="w-full border rounded px-3 py-2"
          placeholder="user_123"
          defaultValue="temp_user_001"
        />
        <p className="text-xs text-gray-400 mt-1">
          暂时使用固定ID，后续接入登录系统
        </p>
        {state.errors?.authorId && (
          <p className="text-red-500 text-xs mt-1">
            {state.errors.authorId[0]}
          </p>
        )}
      </div>

      {state.errors?._form && (
        <p className="text-red-500 text-sm">{state.errors._form}</p>
      )}

      <button
        type="submit"
        className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
      >
        发布文章
      </button>
    </form>
  );
}
