import { notFound } from "next/navigation";
import { BlogPostPageClient } from "./BlogPostPageClient";
import { blogPosts, getBlogPost } from "@/lib/blog-data";
export function generateStaticParams() {
  return blogPosts.map(post => ({
    slug: post.slug
  }));
}
export async function generateMetadata({
  params
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) {
    return {
      title: "Post Not Found",
      description: "The requested blog post could not be found."
    };
  }
  return {
    title: `${post.title} | Devendra Selokar's Blog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
      authors: ["Devendra Selokar"]
    }
  };
}
export default async function BlogPostPage({
  params
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();
  return <BlogPostPageClient post={post} />;
}
