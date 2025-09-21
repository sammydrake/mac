"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { User, Bell, Shield, Save, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"

interface UserData {
  id: string
  name: string
  email: string
  role: string
  bio?: string
  phone?: string
  password?: string
  lastPasswordChange?: string
  preferences?: {
    emailNotifications: boolean
    newsletter: boolean
    eventReminders: boolean
    publicProfile: boolean
    anonymousDonations: boolean
  }
}

export default function SettingsPage() {
  const router = useRouter()
  const [user, setUser] = useState<UserData | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    phone: "",
    emailNotifications: true,
    newsletter: true,
    eventReminders: false,
    publicProfile: false,
    anonymousDonations: false,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [passwordDialog, setPasswordDialog] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })
  const [changingPassword, setChangingPassword] = useState(false)

  useEffect(() => {
    const loadUserData = () => {
      try {
        const demoUser = localStorage.getItem("demo-user")
        if (!demoUser) {
          router.push("/auth/signin")
          return
        }

        const userData = JSON.parse(demoUser)
        setUser(userData)

        const savedPreferences = localStorage.getItem("user-preferences")
        const preferences = savedPreferences ? JSON.parse(savedPreferences) : {}

        setFormData({
          name: userData.name || "Demo User",
          bio: userData.bio || "",
          phone: userData.phone || "",
          emailNotifications: preferences.emailNotifications ?? true,
          newsletter: preferences.newsletter ?? true,
          eventReminders: preferences.eventReminders ?? false,
          publicProfile: preferences.publicProfile ?? false,
          anonymousDonations: preferences.anonymousDonations ?? false,
        })
      } catch (error) {
        console.error("Error loading user data:", error)
        router.push("/auth/signin")
      } finally {
        setLoading(false)
      }
    }

    loadUserData()
  }, [router])

  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      if (!user) return

      const updatedUser = {
        ...user,
        name: formData.name,
        bio: formData.bio,
        phone: formData.phone,
      }

      const preferences = {
        emailNotifications: formData.emailNotifications,
        newsletter: formData.newsletter,
        eventReminders: formData.eventReminders,
        publicProfile: formData.publicProfile,
        anonymousDonations: formData.anonymousDonations,
      }

      localStorage.setItem("demo-user", JSON.stringify(updatedUser))
      localStorage.setItem("user-preferences", JSON.stringify(preferences))

      const usersList = localStorage.getItem("mac_anthony_users")
      if (usersList) {
        const users = JSON.parse(usersList)
        const userIndex = users.findIndex((u: any) => u.id === user.id || u.email === user.email)
        if (userIndex !== -1) {
          users[userIndex] = {
            ...users[userIndex],
            full_name: formData.name,
            bio: formData.bio,
            phone: formData.phone,
            updated_at: new Date().toISOString(),
            preferences,
          }
          localStorage.setItem("mac_anthony_users", JSON.stringify(users))

          // Dispatch storage event for real-time updates
          window.dispatchEvent(
            new StorageEvent("storage", {
              key: "mac_anthony_users",
              newValue: JSON.stringify(users),
            }),
          )
        }
      }

      setUser(updatedUser)
      toast.success("Profile and preferences updated successfully!")
    } catch (error) {
      console.error("Error saving profile:", error)
      toast.error("Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error("Please fill in all password fields")
      return
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match")
      return
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters long")
      return
    }

    setChangingPassword(true)
    try {
      const currentUser = localStorage.getItem("demo-user")
      if (currentUser) {
        const userData = JSON.parse(currentUser)

        // For demo purposes, assume current password is correct if it's not empty
        // In real app, this would verify against stored hash

        const updatedUser = {
          ...userData,
          password: passwordForm.newPassword, // In real app, this would be hashed
          lastPasswordChange: new Date().toISOString(),
        }

        localStorage.setItem("demo-user", JSON.stringify(updatedUser))

        const usersList = localStorage.getItem("mac_anthony_users")
        if (usersList) {
          const users = JSON.parse(usersList)
          const userIndex = users.findIndex((u: any) => u.id === userData.id)
          if (userIndex !== -1) {
            users[userIndex] = { ...users[userIndex], ...updatedUser }
            localStorage.setItem("mac_anthony_users", JSON.stringify(users))
          }
        }

        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        })
        setPasswordDialog(false)
        toast.success("Password changed successfully!")
      }
    } catch (error) {
      console.error("Error changing password:", error)
      toast.error("Failed to change password")
    } finally {
      setChangingPassword(false)
    }
  }

  const handlePreferenceChange = (key: string, value: boolean) => {
    setFormData((prev) => ({ ...prev, [key]: value }))

    setTimeout(() => {
      const preferences = {
        ...formData,
        [key]: value,
      }
      localStorage.setItem(
        "user-preferences",
        JSON.stringify({
          emailNotifications: preferences.emailNotifications,
          newsletter: preferences.newsletter,
          eventReminders: preferences.eventReminders,
          publicProfile: preferences.publicProfile,
          anonymousDonations: preferences.anonymousDonations,
        }),
      )
    }, 100)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Settings</h1>
          <p className="text-muted-foreground">Manage your account preferences and profile information.</p>
        </div>

        <div className="grid gap-6">
          {/* Profile Settings */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Information
              </CardTitle>
              <CardDescription>Update your personal information and profile details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="Enter your email" value={user.email} disabled />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  placeholder="Tell us about yourself"
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Account Role</Label>
                <Badge variant="secondary">{user.role || "User"}</Badge>
              </div>
              <Button className="w-full md:w-auto" onClick={handleSaveProfile} disabled={saving}>
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Saving..." : "Save Profile"}
              </Button>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>Choose how you want to receive updates and notifications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive updates about donations and projects</p>
                </div>
                <Switch
                  checked={formData.emailNotifications}
                  onCheckedChange={(checked) => handlePreferenceChange("emailNotifications", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Newsletter</Label>
                  <p className="text-sm text-muted-foreground">Monthly newsletter with impact stories</p>
                </div>
                <Switch
                  checked={formData.newsletter}
                  onCheckedChange={(checked) => handlePreferenceChange("newsletter", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Event Reminders</Label>
                  <p className="text-sm text-muted-foreground">Get notified about upcoming events</p>
                </div>
                <Switch
                  checked={formData.eventReminders}
                  onCheckedChange={(checked) => handlePreferenceChange("eventReminders", checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Privacy Settings */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy & Security
              </CardTitle>
              <CardDescription>Manage your privacy preferences and account security.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Public Profile</Label>
                  <p className="text-sm text-muted-foreground">Show your profile in donor recognition</p>
                </div>
                <Switch
                  checked={formData.publicProfile}
                  onCheckedChange={(checked) => handlePreferenceChange("publicProfile", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Anonymous Donations</Label>
                  <p className="text-sm text-muted-foreground">Make all donations anonymous by default</p>
                </div>
                <Switch
                  checked={formData.anonymousDonations}
                  onCheckedChange={(checked) => handlePreferenceChange("anonymousDonations", checked)}
                />
              </div>
              <Dialog open={passwordDialog} onOpenChange={setPasswordDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline">Change Password</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Change Password</DialogTitle>
                    <DialogDescription>Enter your current password and choose a new one.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <div className="relative">
                        <Input
                          id="currentPassword"
                          type={showPasswords.current ? "text" : "password"}
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                          placeholder="Enter current password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPasswords((prev) => ({ ...prev, current: !prev.current }))}
                        >
                          {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showPasswords.new ? "text" : "password"}
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                          placeholder="Enter new password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPasswords((prev) => ({ ...prev, new: !prev.new }))}
                        >
                          {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showPasswords.confirm ? "text" : "password"}
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                          placeholder="Confirm new password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))}
                        >
                          {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-4">
                      <Button variant="outline" onClick={() => setPasswordDialog(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button onClick={handleChangePassword} disabled={changingPassword} className="flex-1">
                        {changingPassword ? "Changing..." : "Change Password"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
