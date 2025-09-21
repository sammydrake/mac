"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Plus, Edit, Trash2, Eye } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { supabase } from "@/lib/supabase/client" // make sure you have a supabase client

// BlogPost type for clarity
type BlogPost = {
  id: string
  title: string
  excerpt: string | null
  slug: string
  status: string
  created_at: string
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [postToDelete, setPostToDelete] = useState<BlogPost | null>(null)

  

  // Load posts from Supabase
  useEffect(() => {
    const loadPosts = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from("blog_posts")
        .select("id, title, excerpt, slug, status, created_at")
        .order("created_at", { ascending: false })

      if (error) {
        toast.error("Error loading blog posts")
        console.error(error)
      } else {
        setPosts(data || [])
      }
      setLoading(false)
    }

    loadPosts()
  }, [supabase])

  const handleDeletePost = (post: BlogPost) => {
    setPostToDelete(post)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (postToDelete) {
      const { error } = await supabase.from("blog_posts").delete().eq("id", postToDelete.id)

      if (error) {
        toast.error("Failed to delete blog post")
        console.error(error)
      } else {
        toast.success("Blog post deleted successfully!")
        setPosts((prev) => prev.filter((p) => p.id !== postToDelete.id))
      }
    }
    setDeleteDialogOpen(false)
    setPostToDelete(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Blog Management</h1>
          <p className="text-muted-foreground">Create and manage blog posts and news articles</p>
        </div>
        <Link href="/admin/blog/new">
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="h-4 w-4 mr-2" />
            New Post
          </Button>
        </Link>
      </div>

      {/* Blog Posts List */}
      <div className="grid gap-6">
        {loading ? (
          <p className="text-muted-foreground text-center">Loading blog posts...</p>
        ) : posts.length > 0 ? (
          posts.map((post) => (
            <Card key={post.id} className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <div className="flex items-start justify-between">
                  {/* Post Info */}
                  <div className="space-y-2">
                    <CardTitle className="text-xl">{post.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{post.excerpt}</CardDescription>
                    <div className="flex items-center gap-2">
                      <Badge variant={post.status === "published" ? "default" : "secondary"}>
                        {post.status?.toUpperCase() ?? "DRAFT"}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {post.created_at ? new Date(post.created_at).toLocaleDateString() : ""}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Link href={`/blog/${post.slug}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href={`/admin/blog/${post.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive bg-transparent"
                      onClick={() => handleDeletePost(post)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No blog posts yet.</p>
            <p className="text-muted-foreground text-sm mt-2">Create your first blog post to get started!</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Blog Post</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{postToDelete?.title}"? This action cannot be undone and the post will be
              removed from both the admin dashboard and frontend.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              Delete Post
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
