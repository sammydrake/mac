"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Mail, Calendar, Download, Send } from "lucide-react"

interface NewsletterSubscription {
  id: string
  email: string
  status: "active" | "inactive"
  created_at: string
}

export default function AdminNewsletterPage() {
  const router = useRouter()
  const [subscribers, setSubscribers] = useState<NewsletterSubscription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const demoUser = localStorage.getItem("demo-user")
    if (!demoUser) {
      router.push("/auth/signin")
      return
    }

    const user = JSON.parse(demoUser)
    if (user.email !== "admin@macanthonycharityfoundation.org") {
      router.push("/dashboard")
      return
    }

    loadSubscribers()
  }, [router])

  const loadSubscribers = () => {
    try {
      const newsletterData = localStorage.getItem("newsletter-subscriptions")
      if (newsletterData) {
        const frontendSubscriptions = JSON.parse(newsletterData)
        // Convert frontend format to admin format
        const formattedSubscribers = frontendSubscriptions.map((sub, index) => ({
          id: (index + 1).toString(),
          email: sub.email,
          status: sub.status || "active",
          created_at: sub.subscribedAt || new Date().toISOString(),
        }))
        setSubscribers(formattedSubscribers)
      } else {
        setSubscribers([])
      }
    } catch (error) {
      console.error("Error loading subscribers:", error)
      setSubscribers([])
    } finally {
      setLoading(false)
    }
  }

  const handleExportList = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "Email,Status,Subscribed Date\n" +
      subscribers.map((sub) => `${sub.email},${sub.status},${new Date(sub.created_at).toLocaleDateString()}`).join("\n")

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "newsletter_subscribers.csv")
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleSendCampaign = () => {
    alert("Newsletter campaign feature coming soon!")
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  const activeSubscribers = subscribers.filter((sub) => sub.status === "active").length
  const thisMonthSubscribers = subscribers.filter(
    (sub) => new Date(sub.created_at).getMonth() === new Date().getMonth(),
  ).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Newsletter Management</h1>
          <p className="text-muted-foreground">Manage newsletter subscribers and campaigns</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportList}>
            <Download className="h-4 w-4 mr-2" />
            Export List
          </Button>
          <Button className="bg-primary hover:bg-primary/90" onClick={handleSendCampaign}>
            <Send className="h-4 w-4 mr-2" />
            Send Campaign
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Subscribers</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{subscribers.length}</div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscribers</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeSubscribers}</div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisMonthSubscribers}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle>Subscribers</CardTitle>
          <CardDescription>All newsletter subscribers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {subscribers.length > 0 ? (
              subscribers.map((subscriber) => (
                <div
                  key={subscriber.id}
                  className="flex items-center justify-between p-4 border border-border/50 rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{subscriber.email}</p>
                      <p className="text-sm text-muted-foreground">
                        Subscribed {new Date(subscriber.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant={subscriber.status === "active" ? "default" : "secondary"}>{subscriber.status}</Badge>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">No subscribers yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
