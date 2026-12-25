/**
 * Edit Blog Post Page (Server Component)
 *
 * Route: /blog/[slug]/edit
 * Server-guarded route allowing only the post author or an allowlisted admin
 * to edit an existing post. Unauthorized visitors are redirected to /blog/[slug].
 */

import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EditPostForm from "@/components/EditPostForm";
import { canManagePost } from "@/lib/auth/permissions";
import { getPostBySlug } from "@/lib/dal/posts";

export const dynamic = "force-dynamic";

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [post, session] = await Promise.all([getPostBySlug(slug), auth()]);

  if (!post) {
    notFound();
  }

  if (!canManagePost(session?.user, post)) {
    redirect(`/blog/${post.slug}`);
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 antialiased flex flex-col transition-colors duration-300">
      <Header />

      <main className="grow max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full mt-10">
        <EditPostForm
          post={{
            id: post.id,
            slug: post.slug,
            title: post.title,
            category: post.category,
            excerpt: post.excerpt,
            content: post.content,
            imageUrl: post.imageUrl,
          }}
        />
      </main>

      <Footer />
    </div>
  );
}
