"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Filter, Plus, FolderOpen, Edit, Trash2 } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase/client"

type Project = {
  id: string
  title: string
  location: string
  status: string
  goal_amount: number
  raised_amount: number
  created_at: string
  image_url: string | null
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch all projects from Supabase
  const fetchProjects = async () => {
    setLoading(true)
    const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false })
    if (error) console.error("Error fetching projects:", error.message)
    else setProjects(data as Project[])
    setLoading(false)
  }

  useEffect(() => {
    fetchProjects()
  }, [])

  // Delete project including image
  const handleDelete = async (project: Project) => {
    const confirmed = window.confirm("Are you sure you want to delete this project?")
    if (!confirmed) return

    try {
      // Delete image from storage if exists
      if (project.image_url) {
        const filePath = project.image_url.startsWith("/") ? project.image_url.slice(1) : project.image_url
        const { error: storageError } = await supabase.storage.from("projects").remove([filePath])
        if (storageError) console.error("Error deleting image:", storageError.message)
      }

      // Delete project from database
      const { error: dbError } = await supabase.from("projects").delete().eq("id", project.id)
      if (dbError) {
        console.error("Error deleting project:", dbError.message)
        return
      }

      // Remove project from state for instant UI update
      setProjects(projects.filter(p => p.id !== project.id))
      alert("Project deleted successfully")
    } catch (err) {
      console.error("Deletion error:", err)
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "active": return "default"
      case "completed": return "secondary"
      case "draft": return "outline"
      case "cancelled": return "destructive"
      default: return "secondary"
    }
  }

  if (loading) return <div>Loading...</div>
  if (!projects?.length) return (
    <div className="text-center py-8 text-muted-foreground">
      <FolderOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
      <p>No projects found</p>
      <Button asChild className="mt-4">
        <Link href="/admin/projects/new">Create Your First Project</Link>
      </Button>
    </div>
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Project Management</h1>
          <p className="text-muted-foreground">Manage all NGO projects and campaigns</p>
        </div>
        <Button asChild>
          <Link href="/admin/projects/new">
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search projects..." className="pl-10" />
            </div>
            <div className="flex items-center space-x-2">
              <Select defaultValue="all">
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects Table */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle>All Projects ({projects.length})</CardTitle>
          <CardDescription>Complete list of projects and campaigns</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Goal</TableHead>
                <TableHead>Raised</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map(project => (
                <TableRow key={project.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{project.title}</div>
                      <div className="text-sm text-muted-foreground">{project.location}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(project.status)}>{project.status.toUpperCase()}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{
                          width: `${project.goal_amount ? Math.min((Number(project.raised_amount) / Number(project.goal_amount)) * 100, 100) : 0}%`,
                        }}
                      />
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {project.goal_amount ? Math.round((Number(project.raised_amount) / Number(project.goal_amount)) * 100) : 0}%
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">₦{project.goal_amount?.toLocaleString() || "0"}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">₦{project.raised_amount?.toLocaleString() || "0"}</div>
                  </TableCell>
                  <TableCell>{new Date(project.created_at).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/projects/${project.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Project
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(project)} className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
