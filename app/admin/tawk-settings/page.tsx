"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MessageCircle, Settings, ExternalLink } from "lucide-react"
import { getTawkToSettings, saveTawkToSettings, type TawkToSettings } from "@/lib/data-storage"

export default function TawkSettingsPage() {
  const [settings, setSettings] = useState<TawkToSettings>({
    property_id: "",
    is_enabled: false,
    widget_position: "bottom-right",
    widget_color: "#00b894",
    offline_message: "We're currently offline. Please leave a message and we'll get back to you!",
    created_at: "",
    updated_at: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    const loadSettings = () => {
      const existingSettings = getTawkToSettings()
      if (existingSettings) {
        setSettings(existingSettings)
      }
    }

    loadSettings()

    const handleStorageChange = (e: CustomEvent) => {
      if (e.detail.key === "tawk_settings") {
        loadSettings()
      }
    }

    window.addEventListener("localStorageChange", handleStorageChange as EventListener)
    return () => window.removeEventListener("localStorageChange", handleStorageChange as EventListener)
  }, [])

  const handleSave = async () => {
    setIsLoading(true)
    setMessage(null)

    try {
      if (settings.is_enabled && !settings.property_id.trim()) {
        throw new Error("Property ID is required when Tawk.to is enabled")
      }

      saveTawkToSettings({
        property_id: settings.property_id.trim(),
        is_enabled: settings.is_enabled,
        widget_position: settings.widget_position,
        widget_color: settings.widget_color,
        offline_message: settings.offline_message,
      })

      setMessage({ type: "success", text: "Tawk.to settings saved successfully!" })
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to save settings" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <MessageCircle className="h-8 w-8 text-blue-600" />
        <div>
          <h1 className="text-3xl font-bold">Tawk.to Live Chat Settings</h1>
          <p className="text-muted-foreground">Configure your live chat widget for customer support</p>
        </div>
      </div>

      {message && (
        <Alert className={`mb-6 ${message.type === "error" ? "border-red-500" : "border-green-500"}`}>
          <AlertDescription className={message.type === "error" ? "text-red-700" : "text-green-700"}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Basic Configuration
            </CardTitle>
            <CardDescription>Set up your Tawk.to property ID and enable/disable the chat widget</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="enabled"
                checked={settings.is_enabled}
                onCheckedChange={(checked) => setSettings({ ...settings, is_enabled: checked })}
              />
              <Label htmlFor="enabled">Enable Tawk.to Live Chat</Label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="property_id">Property ID *</Label>
              <Input
                id="property_id"
                placeholder="e.g., 5f8a9b2c3d4e5f6g7h8i9j0k"
                value={settings.property_id}
                onChange={(e) => setSettings({ ...settings, property_id: e.target.value })}
                disabled={!settings.is_enabled}
              />
              <p className="text-sm text-muted-foreground">
                Find this in your Tawk.to dashboard under Administration → Chat Widget
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Widget Customization</CardTitle>
            <CardDescription>Customize the appearance and behavior of your chat widget</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="position">Widget Position</Label>
              <Select
                value={settings.widget_position}
                onValueChange={(value: "bottom-right" | "bottom-left") =>
                  setSettings({ ...settings, widget_position: value })
                }
                disabled={!settings.is_enabled}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bottom-right">Bottom Right</SelectItem>
                  <SelectItem value="bottom-left">Bottom Left</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">Widget Color</Label>
              <div className="flex gap-2">
                <Input
                  id="color"
                  type="color"
                  value={settings.widget_color}
                  onChange={(e) => setSettings({ ...settings, widget_color: e.target.value })}
                  className="w-20"
                  disabled={!settings.is_enabled}
                />
                <Input
                  value={settings.widget_color}
                  onChange={(e) => setSettings({ ...settings, widget_color: e.target.value })}
                  placeholder="#00b894"
                  disabled={!settings.is_enabled}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="offline_message">Offline Message</Label>
              <Textarea
                id="offline_message"
                placeholder="Message shown when agents are offline"
                value={settings.offline_message}
                onChange={(e) => setSettings({ ...settings, offline_message: e.target.value })}
                disabled={!settings.is_enabled}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Setup Instructions</CardTitle>
            <CardDescription>How to get your Tawk.to Property ID</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2 text-sm">
              <p>
                <strong>1.</strong> Go to{" "}
                <a
                  href="https://www.tawk.to"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline inline-flex items-center gap-1"
                >
                  tawk.to <ExternalLink className="h-3 w-3" />
                </a>{" "}
                and create an account
              </p>
              <p>
                <strong>2.</strong> Add your website as a new property
              </p>
              <p>
                <strong>3.</strong> Go to Administration → Chat Widget
              </p>
              <p>
                <strong>4.</strong> Copy the Property ID from the embed code (the long string after /embed.tawk.to/)
              </p>
              <p>
                <strong>5.</strong> Paste it in the Property ID field above and enable the chat
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isLoading} className="min-w-32">
            {isLoading ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </div>
    </div>
  )
}
