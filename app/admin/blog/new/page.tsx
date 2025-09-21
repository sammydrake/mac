import BlogPostForm from "@/components/admin/blog-post-form"

export default function NewBlogPostPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Create New Blog Post</h1>
        <p className="text-muted-foreground">Write and publish a new blog post or news article</p>
      </div>

      <BlogPostForm />
    </div>
  )
}
