"use client"

import { useEffect, useState } from "react"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Heart,
  ArrowRight,
  MapPin,
  Users,
  Droplets,
  GraduationCap,
  Home,
  Stethoscope,
  Leaf,
  Utensils,
  Search,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { supabase } from "@/lib/supabase/client" // Make sure you have supabase client setup

const categories = ["All", "Water & Sanitation", "Education", "Healthcare", "Housing", "Environment", "Nutrition"]

const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case "water & sanitation":
      return Droplets
    case "education":
      return GraduationCap
    case "housing":
      return Home
    case "healthcare":
      return Stethoscope
    case "environment":
      return Leaf
    case "nutrition":
      return Utensils
    default:
      return Heart
  }
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([])
  const [filteredProjects, setFilteredProjects] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("active")

  // Fetch projects from Supabase
  useEffect(() => {
  async function loadProjects() {
    // 1. Fetch projects
    const { data: projectsData, error: projectsError } = await supabase
      .from("projects")
      .select("*")

    if (projectsError) {
      console.error("Error fetching projects:", projectsError)
      return
    }

    // 2. Fetch donations
    const { data: donationsData, error: donationsError } = await supabase
      .from("donations")
      .select("amount, project_id, status")

    if (donationsError) {
      console.error("Error fetching donations:", donationsError)
      return
    }

    // 3. Sum donations by project_id (only completed donations)
    const totals = donationsData.reduce((acc, donation) => {
      if (donation.status === "completed" && donation.project_id) {
        acc[donation.project_id] = (acc[donation.project_id] || 0) + Number(donation.amount)
      }
      return acc
    }, {} as Record<string, number>)

    // 4. Merge totals into projects
    const projectsWithTotals = projectsData.map((project: any) => ({
      ...project,
      raised_amount: totals[project.id] || 0, // fallback if no donations
      gallery: project.gallery || [],
    }))

    setProjects(projectsWithTotals)
    setFilteredProjects(projectsWithTotals)
  }

  loadProjects()
}, [])


  // Filtering logic
  useEffect(() => {
    let filtered = projects

    if (searchTerm) {
      filtered = filtered.filter(
        (project) =>
          project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.location.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (project) => project.category.toLowerCase() === selectedCategory.toLowerCase(),
      )
    }

    if (selectedStatus !== "all") {
      filtered = filtered.filter((project) => project.status === selectedStatus)
    }

    setFilteredProjects(filtered)
  }, [projects, searchTerm, selectedCategory, selectedStatus])

  const featuredProjects = filteredProjects.filter((project) => project.status === "active").slice(0, 3)


  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-20 lg:py-32">
        <div className="container px-4">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Badge variant="secondary" className="text-sm">
              Our Impact Projects
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-balance">
              Projects That
              <span className="text-primary"> Change Lives</span>
            </h1>
            <p className="text-xl text-muted-foreground text-balance max-w-3xl mx-auto">
              Discover our ongoing initiatives around the world. Each project is carefully designed to create lasting,
              sustainable change in communities that need it most.
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 bg-card/30 backdrop-blur-sm">
        <div className="container px-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center space-x-4 w-full md:w-auto">
              <div className="relative flex-1 md:w-80">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search projects..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category.toLowerCase().replace(/\s+/g, "-")}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      {featuredProjects.length > 0 && (
        <section className="py-20">
          <div className="container px-4">
            <div className="text-center space-y-4 mb-12">
              <h2 className="text-3xl md:text-4xl font-bold">Featured Projects</h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                These urgent projects need your support to reach their goals and create immediate impact.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {featuredProjects.map((project) => {
                const IconComponent = getCategoryIcon(project.category)
                const progress =
                  project.goal_amount > 0 ? Math.round((project.raised_amount / project.goal_amount) * 100) : 0

                return (
                  <Card
                    key={project.id}
                    className="overflow-hidden bg-card/50 backdrop-blur-sm border-border/50 hover:bg-card/70 transition-all duration-300"
                  >
                    <div className="aspect-video relative overflow-hidden">
                      <Image
                        src={
                          project.gallery.length > 0
                            ? project.gallery[0]
                            : project.image_url && project.image_url.trim() !== ""
                            ? project.image_url
                            : "/placeholder.svg"
                        }
                        alt={project.title}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute top-4 left-4">
                        <Badge variant="secondary">{project.category}</Badge>
                      </div>
                      <div className="absolute top-4 right-4">
                        <Badge className="bg-primary/90 text-primary-foreground">Featured</Badge>
                      </div>
                      {project.gallery.length > 1 && (
                        <div className="absolute bottom-4 right-4">
                          <Badge variant="secondary" className="bg-black/50 text-white">
                            +{project.gallery.length - 1} more
                          </Badge>
                        </div>
                      )}
                    </div>
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>{project.location}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">{progress}% funded</div>
                      </div>
                      <CardTitle className="text-xl">{project.title}</CardTitle>
                      <CardDescription>{project.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Raised: ₦{project.raised_amount.toLocaleString()}</span>
                          <span>Goal: ₦{project.goal_amount.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <Button className="flex-1" asChild>
                          <Link href={`/donate?project=${project.id}`}>
                            <Heart className="mr-2 h-4 w-4" />
                            Donate Now
                          </Link>
                        </Button>
                        <Button variant="outline" className="bg-transparent" asChild>
                          <Link href={`/projects/${project.id}`}>
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>
      )}
      {/* All Projects */}
      <section className="py-20 bg-card/30 backdrop-blur-sm">
        <div className="container px-4">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">All Projects</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Explore all our active projects and find the cause that resonates with you.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => {
              const IconComponent = getCategoryIcon(project.category)
              const progress =
                project.goal_amount > 0 ? Math.round((project.raised_amount / project.goal_amount) * 100) : 0

              return (
                <Card
                  key={project.id}
                  className="overflow-hidden bg-card/50 backdrop-blur-sm border-border/50 hover:bg-card/70 transition-all duration-300"
                >
                  <div className="aspect-video relative overflow-hidden">
                    <Image
                      src={
                        project.gallery && project.gallery.length > 0
                          ? project.gallery[0]
                          : project.image_url && project.image_url.trim() !== ""
                            ? project.image_url
                            : "/placeholder.svg"
                      }
                      alt={project.title}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-4 left-4">
                      <Badge variant="secondary">{project.category}</Badge>
                    </div>
                    <div className="absolute top-4 right-4">
                      <Badge variant={project.status === "active" ? "default" : "secondary"}>{project.status}</Badge>
                    </div>
                    {project.gallery && project.gallery.length > 1 && (
                      <div className="absolute bottom-4 right-4">
                        <Badge variant="secondary" className="bg-black/50 text-white">
                          +{project.gallery.length - 1} more
                        </Badge>
                      </div>
                    )}
                  </div>
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{project.location}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">{progress}% funded</div>
                    </div>
                    <CardTitle className="text-xl">{project.title}</CardTitle>
                    <CardDescription>{project.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Raised: ₦{project.raised_amount.toLocaleString()}</span>
                        <span>Goal: ₦{project.goal_amount.toLocaleString()}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button className="flex-1" asChild>
                        <Link href={`/donate?project=${project.id}`}>
                          <Heart className="mr-2 h-4 w-4" />
                          Donate Now
                        </Link>
                      </Button>
                      <Button variant="outline" className="bg-transparent" asChild>
                        <Link href={`/projects/${project.id}`}>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {filteredProjects.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No projects found matching your criteria.</p>
              <p className="text-muted-foreground text-sm mt-2">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container px-4">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h2 className="text-3xl md:text-4xl font-bold">Start Your Own Project</h2>
            <p className="text-xl text-muted-foreground">
              Have an idea for a project that could make a difference? We'd love to hear from you and help bring your
              vision to life.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/contact">
                  Propose a Project <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/volunteer">
                  Join Our Team <Users className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      
    </div>
  )
}
