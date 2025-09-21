"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { supabase } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"

export default function ProjectDetailsPage() {
  const params = useParams()
  const { id } = params // project id from URL
  const [project, setProject] = useState<any>(null)

  useEffect(() => {
    async function fetchProject() {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", id)
        .single()

      if (error) {
        console.error("Error loading project:", error)
      } else {
        setProject(data)
      }
    }

    if (id) fetchProject()
  }, [id])

  if (!project) {
    return <p className="text-center py-20">Loading project...</p>
  }

  return (
    <div className="container py-20">
      <Card className="overflow-hidden">
        <div className="w-full max-w-3xl mx-auto">
  <div className="relative w-full h-80 rounded-lg overflow-hidden">
    <Image
      src={
        project.image_url ||
        (project.gallery?.length > 0 ? project.gallery[0] : "/placeholder.svg")
      }
      alt={project.title}
      fill
      className="object-cover"
    />
  </div>
</div>

        <CardHeader>
          <Badge>{project.category}</Badge>
          <CardTitle className="text-3xl mt-4">{project.title}</CardTitle>
          <p className="text-muted-foreground">{project.location}</p>
        </CardHeader>
        <CardContent>
          <p className="mb-6">{project.description}</p>
          <div className="space-y-2">
            <p>
              <strong>Raised:</strong> ₦{project.raised_amount.toLocaleString()}
            </p>
            <p>
              <strong>Goal:</strong> ₦{project.goal_amount.toLocaleString()}
            </p>
            <p>
              <strong>Status:</strong> {project.status}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
