import LogoImage from "@/components/LogoImage"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Users,
  DollarSign,
  FolderOpen,
  Calendar,
  TrendingUp,
  TrendingDown,
  Heart,
  MessageSquare,
  Mail,
  Navigation,
} from "lucide-react"
import Link from "next/link"

export default async function AdminDashboard() {
  const mockStats = {
    totalUsers: 156,
    totalProjects: 8,
    totalDonations: 42,
    totalEvents: 6,
    pendingContacts: 3,
    newsletterSubscribers: 234,
    totalDonationAmount: 360000,
  }

  const mockRecentDonations = [
    {
      id: 1,
      amount: 50000,
      is_anonymous: false,
      profiles: { full_name: "Adebayo Ogundimu" },
      payment_status: "completed",
      created_at: "2024-08-15T10:30:00Z",
    },
    {
      id: 2,
      amount: 25000,
      is_anonymous: false,
      profiles: { full_name: "Fatima Ibrahim" },
      payment_status: "completed",
      created_at: "2024-08-14T14:20:00Z",
    },
  ]

  const mockRecentUsers = [
    {
      id: 1,
      full_name: "Chinedu Okwu",
      email: "chinedu.okwu@outlook.com",
      role: "user",
      created_at: "2024-08-12T16:45:00Z",
    },
    {
      id: 2,
      full_name: "Aisha Mohammed",
      email: "aisha.mohammed@gmail.com",
      role: "volunteer",
      created_at: "2024-08-11T11:30:00Z",
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header with Logo */}
      <div className="flex items-center space-x-4">
        <div className="flex h-16 w-16 items-center justify-center">
          <LogoImage
            src="/mac-anthony-charity-logo.png"
            alt="Mac Anthony Charity Foundation Logo"
            className="h-16 w-16 object-contain"
          />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening with Mac Anthony Charity Foundation.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Donations</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₦{mockStats.totalDonationAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              +8% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.totalProjects}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              +2 new this month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.totalEvents}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingDown className="inline h-3 w-3 mr-1" />
              -1 from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Recent Donations</CardTitle>
              <CardDescription>Latest donations received</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockRecentDonations.map((donation) => (
                  <div
                    key={donation.id}
                    className="flex items-center justify-between p-4 border border-border/50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <Heart className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium">
                          {donation.is_anonymous
                            ? "Anonymous"
                            : donation.profiles?.full_name || "Unknown"}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(donation.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        ₦{Number(donation.amount).toLocaleString()}
                      </div>
                      <Badge
                        variant={
                          donation.payment_status === "completed"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {donation.payment_status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Recent Users</CardTitle>
              <CardDescription>New user registrations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockRecentUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-4 border border-border/50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium">{user.full_name || "Unknown"}</div>
                        <div className="text-sm text-muted-foreground">{user.email}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary">{user.role}</Badge>
                      <div className="text-sm text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common administrative tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full">
                <Link href="/admin/navigation">
                  <Navigation className="mr-2 h-4 w-4" />
                  Manage Navigation
                </Link>
              </Button>

              <Button variant="outline" asChild className="w-full bg-transparent">
                <Link href="/admin/projects/new">
                  <FolderOpen className="mr-2 h-4 w-4" />
                  Create New Project
                </Link>
              </Button>

              <Button variant="outline" asChild className="w-full bg-transparent">
                <Link href="/admin/blog/new">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Write Blog Post
                </Link>
              </Button>

              <Button variant="outline" asChild className="w-full bg-transparent">
                <Link href="/admin/events/new">
                  <Calendar className="mr-2 h-4 w-4" />
                  Create Event
                </Link>
              </Button>

              <Button variant="outline" asChild className="w-full bg-transparent">
                <Link href="/admin/users">
                  <Users className="mr-2 h-4 w-4" />
                  Manage Users
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Items requiring attention</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockStats.pendingContacts > 0 && (
                <div className="flex items-center justify-between p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm">New contact messages</span>
                  </div>
                  <Badge variant="secondary">{mockStats.pendingContacts}</Badge>
                </div>
              )}

              <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Newsletter subscribers</span>
                </div>
                <Badge variant="secondary">{mockStats.newsletterSubscribers}</Badge>
              </div>

              <Button variant="outline" asChild className="w-full bg-transparent">
                <Link href="/admin/contacts">View All Notifications</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
