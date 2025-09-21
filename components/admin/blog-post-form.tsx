"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save, Eye } from "lucide-react"
import { toast } from "sonner"
import { supabase } from "@/lib/supabase/client"

interface BlogPostFormProps {
  post?: {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  status: string | null
  image_url?: string | null
  created_at?: string
  updated_at?: string
}

}

function BlogPostForm({ post }: BlogPostFormProps) {
  const [title, setTitle] = useState(post?.title || "")
  const [slug, setSlug] = useState(post?.slug || "")
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "")
  const [content, setContent] = useState(post?.content ?? "")
  const [status, setStatus] = useState(post?.status ?? "draft")
  const [imageUrl, setImageUrl] = useState(post?.image_url ?? "")
  const [isLoading, setIsLoading] = useState(false)

  const router = useRouter()

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim()
  }

  const handleTitleChange = (value: string) => {
    setTitle(value)
    if (!post) {
      setSlug(generateSlug(value))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const postData = {
        title,
        slug,
        excerpt,
        content,
        status,
        image_url: imageUrl || null,
        author_id: null, // optional — update if you want to store an actual user id
        published_at: status === "published" ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      }

      let error
      if (post) {
        // Update existing post
        const { error: updateError } = await supabase
          .from("blog_posts")
          .update(postData)
          .eq("id", post.id)
        error = updateError
      } else {
        // Insert new post
        const { error: insertError } = await supabase.from("blog_posts").insert([
          {
            ...postData,
            created_at: new Date().toISOString(),
          },
        ])
        error = insertError
      }

      if (error) {
        console.error("Error saving blog post:", error)
        toast.error("Error saving blog post")
      } else {
        toast.success(post ? "Blog post updated!" : "Blog post created!")
        router.push("/admin/blog")
      }
    } catch (err) {
      console.error("Unexpected error:", err)
      toast.error("Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle>Post Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Enter post title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="post-url-slug"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="excerpt">Excerpt</Label>
            <Textarea
              id="excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Brief description of the post"
              rows={3}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">Featured Image URL</Label>
            <Input
              id="image"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle>Content</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your blog post content here..."
            rows={15}
            className="min-h-[400px]"
            required
          />
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={isLoading} className="bg-primary hover:bg-primary/90">
          <Save className="h-4 w-4 mr-2" />
          {isLoading ? "Saving..." : post ? "Update Post" : "Create Post"}
        </Button>

        {slug && (
          <Button type="button" variant="outline" onClick={() => window.open(`/blog/${slug}`, "_blank")}>
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
        )}
      </div>
    </form>
  )
}

export default BlogPostForm
export { BlogPostForm }
