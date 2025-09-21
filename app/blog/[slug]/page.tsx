"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { supabase } from "@/lib/supabase/client"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Calendar, User, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"

type BlogPost = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  image_url: string | null
  status: string | null
  created_at: string
}

export default function BlogPostPage() {
  const params = useParams()
  const slug = params.slug
  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return

    async function loadPost() {
      setLoading(true)

      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .single()

      if (error || !data) {
        console.error("Error loading blog post:", error)
        setPost(null)
      } else {
        setPost(data)
      }

      setLoading(false)
    }

    loadPost()
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5 flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!post) notFound()

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Link href="/blog">
            <Button variant="outline" className="mb-8 bg-transparent">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blog
            </Button>
          </Link>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            {/* Featured image */}
            {post.image_url ? (
              <div className="relative h-64 md:h-96 w-full overflow-hidden rounded-t-lg">
                <Image
                  src={post.image_url.trim() !== "" ? post.image_url : "/placeholder.svg"}
                  alt={post.title}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="relative h-64 md:h-96 w-full overflow-hidden rounded-t-lg">
                <Image src="/placeholder.svg" alt="placeholder" fill className="object-cover" />
              </div>
            )}

            <CardHeader className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">{post.title}</h1>
              {post.excerpt && <p className="text-xl text-muted-foreground">{post.excerpt}</p>}

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>Admin</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(post.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="prose prose-lg max-w-none text-foreground">
                {post.content && post.content.trim() !== "" ? (
                  post.content.split("\n").map((paragraph, idx) => (
                    <p key={idx} className="mb-4 leading-relaxed">
                      {paragraph}
                    </p>
                  ))
                ) : (
                  <p className="text-muted-foreground">No content available.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
