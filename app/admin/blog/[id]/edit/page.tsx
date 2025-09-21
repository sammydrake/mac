"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { BlogPostForm } from "@/components/admin/blog-post-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase/client"

type BlogPost = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  image_url: string | null
  status: string | null
  created_at: string
  updated_at: string
}

export default function EditBlogPostPage() {
  const params = useParams()
  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchPost() {
      const postId = params.id as string

      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("id", postId)
        .single()

      if (error) {
        console.error("Error fetching blog post:", error)
        setPost(null)
      } else {
        setPost(data)
      }

      setLoading(false)
    }

    if (params.id) {
      fetchPost()
    }
  }, [params.id])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded mb-4"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/blog">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Blog Posts
            </Button>
          </Link>
        </div>
        <div className="bg-card/50 backdrop-blur-sm border-border/50 rounded-xl p-8 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Blog Post Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The blog post you're trying to edit could not be found.
          </p>
          <Link href="/admin/blog">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Blog Posts
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/blog">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Blog Posts
          </Button>
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Edit Blog Post</h1>
      </div>

      <div className="bg-card/50 backdrop-blur-sm border-border/50 rounded-xl p-8">
        <BlogPostForm post={post} />
      </div>
    </div>
  )
}
