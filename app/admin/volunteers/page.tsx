"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Mail, Phone, Calendar, Eye, CheckCircle, X } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import * as dataStorage from "@/lib/data-storage"

// Mock volunteer data for demonstration
const mockVolunteers = [
  {
    id: "1",
    full_name: "Adaora Okafor",
    email: "adaora.okafor@email.com",
    phone: "+234 803 123 4567",
    motivation:
      "I want to help improve education in underserved communities and make a positive impact on children's lives.",
    interests: "Education, Community Development, Youth Mentoring",
    skills: "Teaching, Public Speaking, Project Management",
    experience: "3 years volunteering at local schools, organized literacy programs",
    availability: "Weekends",
    status: "pending",
    created_at: "2024-01-15T10:30:00Z",
  },
  {
    id: "2",
    full_name: "Chidi Nwankwo",
    email: "chidi.nwankwo@email.com",
    phone: "+234 807 987 6543",
    motivation:
      "Having grown up in a rural area, I understand the challenges of accessing clean water and want to help solve this problem.",
    interests: "Water & Sanitation, Rural Development, Engineering",
    skills: "Civil Engineering, Project Planning, Community Engagement",
    experience: "5 years in water infrastructure projects, volunteer with local NGOs",
    availability: "Flexible",
    status: "approved",
    created_at: "2024-01-10T14:20:00Z",
  },
  {
    id: "3",
    full_name: "Fatima Abdullahi",
    email: "fatima.abdullahi@email.com",
    phone: "+234 809 456 7890",
    motivation: "I believe everyone deserves access to healthcare and want to contribute to medical outreach programs.",
    interests: "Healthcare, Medical Outreach, Women's Health",
    skills: "Nursing, Health Education, First Aid Training",
    experience: "Registered nurse with 7 years experience, volunteer at medical camps",
    availability: "Weekdays",
    status: "approved",
    created_at: "2024-01-08T09:15:00Z",
  },
  {
    id: "4",
    full_name: "Emeka Okonkwo",
    email: "emeka.okonkwo@email.com",
    phone: "+234 805 234 5678",
    motivation: "I want to use my business skills to help the foundation grow and reach more people in need.",
    interests: "Business Development, Fundraising, Marketing",
    skills: "Business Strategy, Digital Marketing, Event Planning",
    experience: "10 years in corporate sector, organized charity events",
    availability: "Evenings",
    status: "pending",
    created_at: "2024-01-12T16:45:00Z",
  },
]

export default function AdminVolunteersPage() {
  const [volunteers, setVolunteers] = useState([])
  const [loading, setLoading] = useState(true)

  const handleApproveVolunteer = async (volunteerId: string) => {
    try {
      const updatedVolunteers = volunteers.map((volunteer) =>
        volunteer.id === volunteerId
          ? { ...volunteer, status: "approved", updated_at: new Date().toISOString() }
          : volunteer,
      )

      localStorage.setItem("mac_anthony_volunteer_applications", JSON.stringify(updatedVolunteers))
      setVolunteers(updatedVolunteers)

      // Create notification for user
      const volunteer = volunteers.find((v) => v.id === volunteerId)
      if (volunteer) {
        const notification = {
          id: Date.now().toString(),
          user_email: volunteer.email,
          type: "volunteer_approved",
          title: "Volunteer Application Approved",
          message: `Congratulations! Your volunteer application has been approved. Welcome to the Mac Anthony Charity Foundation team!`,
          status: "unread",
          created_at: new Date().toISOString(),
        }
        dataStorage.saveNotification(notification)
      }

      window.dispatchEvent(new CustomEvent("volunteersUpdated"))
      toast.success("Volunteer application approved successfully!")
    } catch (error) {
      console.error("Error approving volunteer:", error)
      toast.error("Failed to approve volunteer application")
    }
  }

  const handleRejectVolunteer = async (volunteerId: string) => {
    try {
      const updatedVolunteers = volunteers.map((volunteer) =>
        volunteer.id === volunteerId
          ? { ...volunteer, status: "rejected", updated_at: new Date().toISOString() }
          : volunteer,
      )

      localStorage.setItem("mac_anthony_volunteer_applications", JSON.stringify(updatedVolunteers))
      setVolunteers(updatedVolunteers)

      // Create notification for user
      const volunteer = volunteers.find((v) => v.id === volunteerId)
      if (volunteer) {
        const notification = {
          id: Date.now().toString(),
          user_email: volunteer.email,
          type: "volunteer_rejected",
          title: "Volunteer Application Update",
          message: `Thank you for your interest in volunteering with us. Unfortunately, we cannot proceed with your application at this time. Please feel free to apply again in the future.`,
          status: "unread",
          created_at: new Date().toISOString(),
        }
        dataStorage.saveNotification(notification)
      }

      window.dispatchEvent(new CustomEvent("volunteersUpdated"))
      toast.success("Volunteer application rejected")
    } catch (error) {
      console.error("Error rejecting volunteer:", error)
      toast.error("Failed to reject volunteer application")
    }
  }

  useEffect(() => {
    const loadVolunteers = () => {
      try {
        const storedVolunteers = localStorage.getItem("mac_anthony_volunteer_applications")
        if (storedVolunteers) {
          const parsedVolunteers = JSON.parse(storedVolunteers)
          setVolunteers(parsedVolunteers)
        } else {
          // Keep mock data as fallback
          setVolunteers(mockVolunteers)
        }
      } catch (error) {
        console.error("Error loading volunteers:", error)
        setVolunteers(mockVolunteers)
      } finally {
        setLoading(false)
      }
    }

    loadVolunteers()

    // Listen for storage changes
    const handleStorageChange = (e) => {
      if (e.key === "mac_anthony_volunteer_applications") {
        loadVolunteers()
      }
    }

    const handleCustomStorageChange = (e) => {
      if (e.detail?.key === "volunteer_applications") {
        loadVolunteers()
      }
    }

    window.addEventListener("storage", handleStorageChange)
    window.addEventListener("volunteersUpdated", loadVolunteers)
    window.addEventListener("localStorageChange", handleCustomStorageChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("volunteersUpdated", loadVolunteers)
      window.removeEventListener("localStorageChange", handleCustomStorageChange)
    }
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading volunteer applications...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Volunteer Applications</h1>
          <p className="text-muted-foreground">Review and manage volunteer applications</p>
        </div>
      </div>

      <div className="grid gap-6">
        {volunteers?.map((volunteer) => (
          <Card key={volunteer.id} className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle className="text-xl">{volunteer.full_name}</CardTitle>
                  <CardDescription className="line-clamp-2">{volunteer.motivation}</CardDescription>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      <span>{volunteer.email}</span>
                    </div>
                    {volunteer.phone && (
                      <div className="flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        <span>{volunteer.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(volunteer.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        volunteer.status === "approved"
                          ? "default"
                          : volunteer.status === "pending"
                            ? "secondary"
                            : "destructive"
                      }
                    >
                      {volunteer.status}
                    </Badge>
                    <span className="text-sm text-muted-foreground">Available: {volunteer.availability}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  {volunteer.status === "pending" && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-green-600 hover:text-green-600 hover:bg-green-50 bg-transparent"
                        onClick={() => handleApproveVolunteer(volunteer.id)}
                      >
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive hover:bg-red-50 bg-transparent"
                        onClick={() => handleRejectVolunteer(volunteer.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm">
                  <strong>Interests:</strong> {volunteer.interests}
                </p>
                <p className="text-sm">
                  <strong>Skills:</strong> {volunteer.skills}
                </p>
                {volunteer.experience && (
                  <p className="text-sm">
                    <strong>Experience:</strong> {volunteer.experience}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
