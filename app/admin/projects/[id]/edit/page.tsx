"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { ProjectForm } from "@/components/admin/project-form"
import { supabase } from "@/lib/supabase/client"

type Project = {
  id: string
  title: string
  location: string
  status: string
  goal_amount: number
  raised_amount: number
  created_at: string
}

export default function EditProjectPage() {
  const params = useParams()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProject = async () => {
      const projectId = params.id as string
      if (!projectId) return

      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", projectId)
        .single() // ensures only one result

      if (error) {
        console.error("Project fetch error:", error)
        setProject(null)
      } else {
        setProject(data)
      }
      setLoading(false)
    }

    fetchProject()
  }, [params.id])

  if (loading) return <div>Loading...</div>
  if (!project) return <div>Project not found</div>

  return <ProjectForm initialData={project} isEditing={true} />
}
