"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, Search, Users, Heart, DollarSign, Clock } from "lucide-react"
import { getProjectSupporters, getProjects, type ProjectSupporter, type Project } from "@/lib/data-storage"
import { toast } from "sonner"

export default function ProjectSupportersPage() {
  const router = useRouter()
  const [supporters, setSupporters] = useState<ProjectSupporter[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [filteredSupporters, setFilteredSupporters] = useState<ProjectSupporter[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedProject, setSelectedProject] = useState("all")
  const [selectedSupportType, setSelectedSupportType] = useState("all")

  useEffect(() => {
    // Check authentication
    const demoUser = localStorage.getItem("demo-user")
    if (!demoUser) {
      router.push("/auth/signin")
      return
    }

    try {
      const user = JSON.parse(demoUser)
      if (user.role !== "admin" && user.role !== "super_admin" && user.role !== "Super Admin") {
        console.log("[v0] User role:", user.role, "- redirecting to dashboard")
        router.push("/dashboard")
        return
      }

      loadData()
    } catch (error) {
      console.error("[v0] Error parsing user data:", error)
      router.push("/auth/signin")
    }
  }, [router])

  const loadData = () => {
    const supportersData = getProjectSupporters()
    const projectsData = getProjects()
    setSupporters(supportersData)
    setProjects(projectsData)
    setFilteredSupporters(supportersData)
  }

  useEffect(() => {
    let filtered = supporters

    if (searchTerm) {
      filtered = filtered.filter(
        (supporter) =>
          supporter.supporter_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          supporter.supporter_email.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (selectedProject !== "all") {
      filtered = filtered.filter((supporter) => supporter.project_id === selectedProject)
    }

    if (selectedSupportType !== "all") {
      filtered = filtered.filter((supporter) => supporter.support_type === selectedSupportType)
    }

    setFilteredSupporters(filtered)
  }, [supporters, searchTerm, selectedProject, selectedSupportType])

  const getProjectTitle = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId)
    return project?.title || "Unknown Project"
  }

  const exportSupporters = () => {
    try {
      const csvContent = [
        ["Project", "Supporter Name", "Email", "Phone", "Support Type", "Amount", "Message", "Date"].join(","),
        ...filteredSupporters.map((supporter) =>
          [
            getProjectTitle(supporter.project_id),
            supporter.supporter_name,
            supporter.supporter_email,
            supporter.supporter_phone || "",
            supporter.support_type,
            supporter.support_amount || "",
            `"${supporter.message || ""}"`,
            new Date(supporter.created_at).toLocaleDateString(),
          ].join(","),
        ),
      ].join("\n")

      const blob = new Blob([csvContent], { type: "text/csv" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `project-supporters-${new Date().toISOString().split("T")[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)

      toast.success("Project supporters exported successfully!")
    } catch (error) {
      console.error("Export error:", error)
      toast.error("Failed to export project supporters")
    }
  }

  const getTotalSupportAmount = () => {
    return filteredSupporters
      .filter((s) => s.support_type === "financial" && s.support_amount)
      .reduce((total, s) => total + (s.support_amount || 0), 0)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Project Supporters</h1>
          <p className="text-muted-foreground">Manage and track project supporters and their contributions</p>
        </div>
        {filteredSupporters.length > 0 && (
          <Button onClick={exportSupporters} className="flex items-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </Button>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Supporters</p>
                <p className="text-2xl font-bold">{filteredSupporters.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Financial Support</p>
                <p className="text-2xl font-bold">₦{getTotalSupportAmount().toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Heart className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-sm text-muted-foreground">Volunteers</p>
                <p className="text-2xl font-bold">
                  {filteredSupporters.filter((s) => s.support_type === "volunteer").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold">
                  {
                    filteredSupporters.filter((s) => {
                      const supportDate = new Date(s.created_at)
                      const now = new Date()
                      return (
                        supportDate.getMonth() === now.getMonth() && supportDate.getFullYear() === now.getFullYear()
                      )
                    }).length
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Project</label>
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Projects</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Support Type</label>
              <Select value={selectedSupportType} onValueChange={setSelectedSupportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="financial">Financial</SelectItem>
                  <SelectItem value="volunteer">Volunteer</SelectItem>
                  <SelectItem value="resource">Resource</SelectItem>
                  <SelectItem value="advocacy">Advocacy</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Supporters Table */}
      <Card>
        <CardHeader>
          <CardTitle>Project Supporters ({filteredSupporters.length})</CardTitle>
          <CardDescription>List of all supporters and their contributions to projects</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredSupporters.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Supporter</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Support Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSupporters.map((supporter) => (
                    <TableRow key={supporter.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{supporter.supporter_name}</div>
                          <div className="text-sm text-muted-foreground">{supporter.supporter_email}</div>
                          {supporter.supporter_phone && (
                            <div className="text-sm text-muted-foreground">{supporter.supporter_phone}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{getProjectTitle(supporter.project_id)}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {supporter.support_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {supporter.support_amount ? `₦${supporter.support_amount.toLocaleString()}` : "-"}
                      </TableCell>
                      <TableCell>{new Date(supporter.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={supporter.status === "active" ? "default" : "secondary"}>
                          {supporter.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No project supporters found</p>
              <p className="text-sm">Supporters will appear here when users support projects from the frontend</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
