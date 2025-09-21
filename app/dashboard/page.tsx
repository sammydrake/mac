"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, Users, Calendar, DollarSign, Settings, User, Bell, CheckCircle, X } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { dataStorage } from "@/lib/data-storage"

interface DemoUser {
  id: string
  email: string
  role: string
  name?: string
}

interface UserStats {
  totalDonations: number
  donationAmount: number
  eventsRegistered: number
  volunteerApplications: number
  projectsSupported: number
}

function AdminDashboard({ user, stats }: { user: DemoUser; stats: UserStats }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome to Mac Anthony Charity Foundation Dashboard!</h1>
          <p className="text-muted-foreground">
            Super Admin Dashboard - Full access to all foundation management tools.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4 text-center">
              <Heart className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">₦{stats.donationAmount.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Total Donated</div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4 text-center">
              <Users className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">{stats.volunteerApplications}</div>
              <div className="text-sm text-muted-foreground">Lives Impacted</div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4 text-center">
              <Calendar className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">{stats.eventsRegistered}</div>
              <div className="text-sm text-muted-foreground">Events Attended</div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4 text-center">
              <DollarSign className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">{stats.projectsSupported}</div>
              <div className="text-sm text-muted-foreground">Projects Supported</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Admin Panel Access */}
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Admin Dashboard</CardTitle>
                <CardDescription>Manage all aspects of Mac Anthony Charity Foundation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Settings className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <p className="text-muted-foreground mb-4">
                    Access admin panel to manage users, projects, donations, and all foundation activities.
                  </p>
                  <div className="flex gap-2 justify-center">
                    <Button asChild>
                      <Link href="/admin">Admin Panel</Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link href="/projects">View Projects</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recommended Projects */}
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Recommended for You</CardTitle>
                <CardDescription>Projects that align with your interests</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-4 border border-border/50 rounded-lg">
                    <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Heart className="h-8 w-8 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">Clean Water Initiative</h3>
                      <p className="text-sm text-muted-foreground">Providing clean water access in rural communities</p>
                      <Badge variant="secondary" className="mt-1">
                        75% funded
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/projects">Learn More</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  <Image
                    src="/mac-anthony-charity-logo.png"
                    alt="Mac Anthony Charity Foundation"
                    width={64}
                    height={64}
                    className="rounded-lg"
                  />
                </div>
                <CardTitle>Mac Anthony Charity Foundation</CardTitle>
                <CardDescription>Making a difference in communities worldwide</CardDescription>
              </CardHeader>
            </Card>

            {/* Admin Profile Card */}
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Admin Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="text-sm font-medium">Email</div>
                  <div className="text-sm text-muted-foreground">{user.email}</div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">Role</div>
                  <Badge variant="default">Super Admin</Badge>
                </div>

                <div className="pt-4 space-y-2">
                  <Button asChild className="w-full">
                    <Link href="/admin">Admin Panel</Link>
                  </Button>

                  <Button variant="outline" className="w-full bg-transparent" size="sm" asChild>
                    <Link href="/settings">
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild className="w-full">
                  <Link href="/donate">
                    <Heart className="h-4 w-4 mr-2" />
                    Make a Donation
                  </Link>
                </Button>

                <Button variant="outline" asChild className="w-full bg-transparent">
                  <Link href="/volunteer">
                    <Users className="h-4 w-4 mr-2" />
                    Volunteer
                  </Link>
                </Button>

                <Button variant="outline" asChild className="w-full bg-transparent">
                  <Link href="/events">
                    <Calendar className="h-4 w-4 mr-2" />
                    View Events
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

function UserDashboard({ user, stats }: { user: DemoUser; stats: UserStats }) {
  const [userEvents, setUserEvents] = useState<any[]>([])
  const [userDonations, setUserDonations] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])

  const handleMarkAsRead = (notificationId: string) => {
    dataStorage.markNotificationAsRead(notificationId)
    setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, status: "read" } : n)))
  }

  useEffect(() => {
    const eventRegistrations = dataStorage.getEventRegistrations()
    const userEventRegs = eventRegistrations.filter((reg) => reg.email === user.email)
    setUserEvents(userEventRegs)

    const donations = dataStorage.getDonations()
    const userDonationHistory = donations.filter((donation) => donation.donor_email === user.email)
    setUserDonations(userDonationHistory)

    const userNotifications = dataStorage.getUserNotifications(user.email)
    setNotifications(userNotifications)
  }, [user.email])

  useEffect(() => {
    const handleNotificationUpdate = () => {
      const userNotifications = dataStorage.getUserNotifications(user.email)
      setNotifications(userNotifications)
    }

    window.addEventListener("localStorageChange", handleNotificationUpdate)
    return () => window.removeEventListener("localStorageChange", handleNotificationUpdate)
  }, [user.email])

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome to Mac Anthony Charity Foundation!</h1>
          <p className="text-muted-foreground">
            Thank you for joining our mission to make a difference in communities worldwide.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4 text-center">
              <Heart className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">₦{stats.donationAmount.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">My Donations</div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4 text-center">
              <Users className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">{stats.volunteerApplications}</div>
              <div className="text-sm text-muted-foreground">Volunteer Hours</div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4 text-center">
              <Calendar className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">{stats.eventsRegistered}</div>
              <div className="text-sm text-muted-foreground">Events Attended</div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4 text-center">
              <DollarSign className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">{stats.totalDonations}</div>
              <div className="text-sm text-muted-foreground">Projects Supported</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {notifications.length > 0 && (
              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notifications
                    {notifications.filter((n) => n.status === "unread").length > 0 && (
                      <Badge variant="destructive" className="ml-2">
                        {notifications.filter((n) => n.status === "unread").length}
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription>Updates about your volunteer applications and activities</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {notifications.slice(0, 5).map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 border rounded-lg ${
                          notification.status === "unread" ? "border-primary/50 bg-primary/5" : "border-border/50"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              {notification.type === "volunteer_approved" && (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              )}
                              {notification.type === "volunteer_rejected" && <X className="h-4 w-4 text-red-600" />}
                              <h4 className="font-medium text-sm">{notification.title}</h4>
                              {notification.status === "unread" && (
                                <Badge variant="secondary" className="text-xs">
                                  New
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(notification.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          {notification.status === "unread" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarkAsRead(notification.id)}
                              className="text-xs"
                            >
                              Mark as read
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {userEvents.length > 0 && (
              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardHeader>
                  <CardTitle>My Event Registrations</CardTitle>
                  <CardDescription>Events you've registered for</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {userEvents.slice(0, 3).map((registration, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 border border-border/50 rounded-lg"
                      >
                        <div>
                          <h4 className="font-medium">{registration.eventTitle}</h4>
                          <p className="text-sm text-muted-foreground">
                            Registered on {new Date(registration.registeredAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant="secondary">Registered</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {userDonations.length > 0 && (
              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardHeader>
                  <CardTitle>Recent Donations</CardTitle>
                  <CardDescription>Your donation history</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {userDonations.slice(0, 3).map((donation, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 border border-border/50 rounded-lg"
                      >
                        <div>
                          <h4 className="font-medium">₦{donation.amount.toLocaleString()}</h4>
                          <p className="text-sm text-muted-foreground">
                            {new Date(donation.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant="default">Completed</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Get Started</CardTitle>
                <CardDescription>Explore ways to make an impact with Mac Anthony Charity Foundation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <User className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <p className="text-muted-foreground mb-4">
                    Start your journey with us by exploring our projects, volunteering, or making a donation.
                  </p>
                  <div className="flex gap-2 justify-center">
                    <Button asChild>
                      <Link href="/donate">Make a Donation</Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link href="/volunteer">Volunteer</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Featured Projects</CardTitle>
                <CardDescription>Projects that need your support</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-4 border border-border/50 rounded-lg">
                    <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Heart className="h-8 w-8 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">Clean Water Initiative</h3>
                      <p className="text-sm text-muted-foreground">Providing clean water access in rural communities</p>
                      <Badge variant="secondary" className="mt-1">
                        75% funded
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/projects">Learn More</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  <Image
                    src="/mac-anthony-charity-logo.png"
                    alt="Mac Anthony Charity Foundation"
                    width={64}
                    height={64}
                    className="rounded-lg"
                  />
                </div>
                <CardTitle>Mac Anthony Charity Foundation</CardTitle>
                <CardDescription>Making a difference in communities worldwide</CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>My Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="text-sm font-medium">Email</div>
                  <div className="text-sm text-muted-foreground">{user.email}</div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">Role</div>
                  <Badge variant="secondary">Member</Badge>
                </div>

                <div className="pt-4 space-y-2">
                  <Button variant="outline" className="w-full bg-transparent" size="sm" asChild>
                    <Link href="/settings">
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild className="w-full">
                  <Link href="/donate">
                    <Heart className="h-4 w-4 mr-2" />
                    Make a Donation
                  </Link>
                </Button>

                <Button variant="outline" asChild className="w-full bg-transparent">
                  <Link href="/volunteer">
                    <Users className="h-4 w-4 mr-2" />
                    Volunteer
                  </Link>
                </Button>

                <Button variant="outline" asChild className="w-full bg-transparent">
                  <Link href="/events">
                    <Calendar className="h-4 w-4 mr-2" />
                    View Events
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [user, setUser] = useState<DemoUser | null>(null)
  const [stats, setStats] = useState<UserStats>({
    totalDonations: 0,
    donationAmount: 0,
    eventsRegistered: 0,
    volunteerApplications: 0,
    projectsSupported: 0,
  })

  useEffect(() => {
    const storedUser = localStorage.getItem("demo-user")
    if (storedUser) {
      const parsedUser: DemoUser = JSON.parse(storedUser)
      setUser(parsedUser)
      // TODO: Fetch live stats from Supabase if needed
    } else {
      window.location.href = "/auth/login"
    }
  }, [])

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading dashboard...</p>
      </div>
    )
  }

  // Render AdminDashboard or UserDashboard based on role
  return user.role.toLowerCase() === "super_admin" ? (
    <AdminDashboard user={user} stats={stats} />
  ) : (
    <UserDashboard user={user} stats={stats} />
  )
}