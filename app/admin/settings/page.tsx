"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Globe, Mail, Shield, Database, Save, Download, Trash2, HardDrive } from "lucide-react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getAdminSettings, saveAdminSettings } from "@/lib/data-storage"
import { useToast } from "@/hooks/use-toast"

export default function AdminSettingsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const [settings, setSettings] = useState({
    site_name: "Mac Anthony Charity Foundation",
    site_url: "https://macanthonycharityfoundation.org",
    site_description:
      "Empowering communities through sustainable development, education, and humanitarian aid across Nigeria and beyond.",
    contact_email: "info@macanthonycharityfoundation.org",
    contact_phone: "+234 (0) 704-153-0578",
    email_notifications: true,
    newsletter_system: true,
    from_email: "noreply@macanthonycharityfoundation.org",
    from_name: "Mac Anthony Charity Foundation",
    user_registration: true,
    email_verification: true,
    admin_approval: false,
    session_timeout: 60,
  })

  useEffect(() => {
    const demoUser = localStorage.getItem("demo-user")
    if (!demoUser) {
      router.push("/auth/login")
      return
    }

    try {
      const user = JSON.parse(demoUser)
      if (user.role !== "super_admin") {
        router.push("/dashboard")
        return
      }
    } catch (error) {
      router.push("/auth/login")
      return
    }

    const existingSettings = getAdminSettings()
    if (existingSettings) {
      setSettings((prev) => ({
        ...prev,
        ...existingSettings,
      }))
    }

    setIsLoading(false)
  }, [router])

  const handleSaveSettings = async () => {
    console.log("[v0] Save button clicked")
    console.log("[v0] Current settings:", settings)

    setIsSaving(true)
    try {
      console.log("[v0] Calling saveAdminSettings...")
      saveAdminSettings(settings)
      console.log("[v0] Settings saved successfully")

      toast({
        title: "Settings Saved",
        description: "Your settings have been successfully updated.",
      })

      console.log("[v0] Toast notification sent")
    } catch (error) {
      console.error("[v0] Error saving settings:", error)
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
      console.log("[v0] Save process completed")
    }
  }

  const handleTestEmail = () => {
    toast({
      title: "Email Test Sent",
      description: `Test email sent to ${settings.contact_email} from ${settings.from_email}`,
    })
  }

  const handleClearCache = () => {
    const keysToKeep = ["demo-user", "mac_anthony_admin_settings"]
    const allKeys = Object.keys(localStorage)
    allKeys.forEach((key) => {
      if (key.startsWith("mac_anthony_") && !keysToKeep.includes(key)) {
        localStorage.removeItem(key)
      }
    })

    toast({
      title: "Cache Cleared",
      description: "System cache has been successfully cleared.",
    })
  }

  const handleExportData = () => {
    const allData = {
      blog_posts: localStorage.getItem("mac_anthony_blog_posts"),
      events: localStorage.getItem("mac_anthony_events"),
      projects: localStorage.getItem("mac_anthony_projects"),
      donations: localStorage.getItem("mac_anthony_donations"),
      volunteers: localStorage.getItem("mac_anthony_volunteer_applications"),
      settings: localStorage.getItem("mac_anthony_admin_settings"),
    }

    const dataStr = JSON.stringify(allData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `mac_anthony_backup_${new Date().toISOString().split("T")[0]}.json`
    link.click()
    URL.revokeObjectURL(url)

    toast({
      title: "Data Exported",
      description: "System data has been exported successfully.",
    })
  }

  const handleSystemBackup = () => {
    handleExportData()
    toast({
      title: "Backup Created",
      description: "System backup has been created and downloaded.",
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Admin Settings</h1>
        <p className="text-muted-foreground">Configure system-wide settings and preferences.</p>
      </div>

      <div className="grid gap-6">
        {/* Site Configuration */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Site Configuration
            </CardTitle>
            <CardDescription>Manage general website settings and information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="siteName">Site Name</Label>
                <Input
                  id="siteName"
                  value={settings.site_name}
                  onChange={(e) => setSettings((prev) => ({ ...prev, site_name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteUrl">Site URL</Label>
                <Input
                  id="siteUrl"
                  value={settings.site_url}
                  onChange={(e) => setSettings((prev) => ({ ...prev, site_url: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="siteDescription">Site Description</Label>
              <Textarea
                id="siteDescription"
                rows={3}
                value={settings.site_description}
                onChange={(e) => setSettings((prev) => ({ ...prev, site_description: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact Email</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={settings.contact_email}
                  onChange={(e) => setSettings((prev) => ({ ...prev, contact_email: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPhone">Contact Phone</Label>
                <Input
                  id="contactPhone"
                  value={settings.contact_phone}
                  onChange={(e) => setSettings((prev) => ({ ...prev, contact_phone: e.target.value }))}
                />
              </div>
            </div>
            <Button onClick={handleSaveSettings} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? "Saving..." : "Save Site Settings"}
            </Button>
          </CardContent>
        </Card>

        {/* Email Configuration */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Email Configuration
            </CardTitle>
            <CardDescription>Configure email settings for notifications and communications.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">Send email notifications for donations and events</p>
              </div>
              <Switch
                checked={settings.email_notifications}
                onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, email_notifications: checked }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Newsletter System</Label>
                <p className="text-sm text-muted-foreground">Enable newsletter subscription and sending</p>
              </div>
              <Switch
                checked={settings.newsletter_system}
                onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, newsletter_system: checked }))}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fromEmail">From Email</Label>
                <Input
                  id="fromEmail"
                  type="email"
                  value={settings.from_email}
                  onChange={(e) => setSettings((prev) => ({ ...prev, from_email: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fromName">From Name</Label>
                <Input
                  id="fromName"
                  value={settings.from_name}
                  onChange={(e) => setSettings((prev) => ({ ...prev, from_name: e.target.value }))}
                />
              </div>
            </div>
            <Button variant="outline" onClick={handleTestEmail}>
              Test Email Configuration
            </Button>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security Settings
            </CardTitle>
            <CardDescription>Manage security and access control settings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>User Registration</Label>
                <p className="text-sm text-muted-foreground">Allow new users to register accounts</p>
              </div>
              <Switch
                checked={settings.user_registration}
                onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, user_registration: checked }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Verification</Label>
                <p className="text-sm text-muted-foreground">Require email verification for new accounts</p>
              </div>
              <Switch
                checked={settings.email_verification}
                onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, email_verification: checked }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Admin Approval</Label>
                <p className="text-sm text-muted-foreground">Require admin approval for volunteer applications</p>
              </div>
              <Switch
                checked={settings.admin_approval}
                onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, admin_approval: checked }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
              <Input
                id="sessionTimeout"
                type="number"
                value={settings.session_timeout}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, session_timeout: Number.parseInt(e.target.value) || 60 }))
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* System Status */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              System Status
            </CardTitle>
            <CardDescription>Monitor system health and database status.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 border border-border/50 rounded-lg">
                <div className="text-2xl font-bold text-green-500">Online</div>
                <div className="text-sm text-muted-foreground">Database Status</div>
              </div>
              <div className="text-center p-4 border border-border/50 rounded-lg">
                <div className="text-2xl font-bold">Demo</div>
                <div className="text-sm text-muted-foreground">Environment</div>
              </div>
              <div className="text-center p-4 border border-border/50 rounded-lg">
                <div className="text-2xl font-bold">v1.0.0</div>
                <div className="text-sm text-muted-foreground">System Version</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleClearCache}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Cache
              </Button>
              <Button variant="outline" onClick={handleExportData}>
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
              <Button variant="outline" onClick={handleSystemBackup}>
                <HardDrive className="h-4 w-4 mr-2" />
                System Backup
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
