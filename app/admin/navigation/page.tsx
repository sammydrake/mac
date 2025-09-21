"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Trash2, Plus, GripVertical, Save } from "lucide-react"
import {
  getSiteSettings,
  saveSiteSettings,
  type NavigationItem,
  type SiteSettings,
  addNavigationItem,
  deleteNavigationItem,
  updateNavigationItem,
} from "@/lib/navigation-storage"

export default function AdminNavigationPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [newItem, setNewItem] = useState({ name: "", href: "" })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadSettings = () => {
      const currentSettings = getSiteSettings()
      setSettings(currentSettings)
      setIsLoading(false)
    }
    loadSettings()
  }, [])

  const handleSaveSettings = () => {
    if (settings) {
      saveSiteSettings(settings)
      alert("Settings saved successfully!")
    }
  }

  const handleAddItem = () => {
    if (newItem.name && newItem.href) {
      const maxOrder = Math.max(...(settings?.navigationItems.map((item) => item.order) || [0]))
      addNavigationItem({
        name: newItem.name,
        href: newItem.href,
        order: maxOrder + 1,
        visible: true,
      })
      setNewItem({ name: "", href: "" })
      setSettings(getSiteSettings())
    }
  }

  const handleDeleteItem = (id: string) => {
    deleteNavigationItem(id)
    setSettings(getSiteSettings())
  }

  const handleToggleVisibility = (id: string, visible: boolean) => {
    updateNavigationItem(id, { visible })
    setSettings(getSiteSettings())
  }

  const handleUpdateItem = (id: string, field: keyof NavigationItem, value: string | number) => {
    updateNavigationItem(id, { [field]: value })
    setSettings(getSiteSettings())
  }

  if (isLoading || !settings) {
    return <div className="p-6">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Navigation Management</h1>
          <p className="text-muted-foreground">Manage your website navigation and branding</p>
        </div>
        <Button onClick={handleSaveSettings} className="flex items-center gap-2">
          <Save className="h-4 w-4" />
          Save Changes
        </Button>
      </div>

      {/* Site Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Site Settings</CardTitle>
          <CardDescription>Configure your organization's branding</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="orgName">Organization Name</Label>
              <Input
                id="orgName"
                value={settings.organizationName}
                onChange={(e) => setSettings({ ...settings, organizationName: e.target.value })}
                placeholder="Enter organization name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="primaryColor">Primary Color</Label>
              <Input
                id="primaryColor"
                type="color"
                value={settings.primaryColor}
                onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation Items */}
      <Card>
        <CardHeader>
          <CardTitle>Navigation Items</CardTitle>
          <CardDescription>Manage your website navigation menu</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Current Navigation Items */}
          <div className="space-y-3">
            {settings.navigationItems
              .sort((a, b) => a.order - b.order)
              .map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-4 border rounded-lg">
                  <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />

                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      value={item.name}
                      onChange={(e) => handleUpdateItem(item.id, "name", e.target.value)}
                      placeholder="Menu name"
                    />
                    <Input
                      value={item.href}
                      onChange={(e) => handleUpdateItem(item.id, "href", e.target.value)}
                      placeholder="/path"
                    />
                    <Input
                      type="number"
                      value={item.order}
                      onChange={(e) => handleUpdateItem(item.id, "order", Number.parseInt(e.target.value))}
                      placeholder="Order"
                      min="1"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Switch
                      checked={item.visible}
                      onCheckedChange={(checked) => handleToggleVisibility(item.id, checked)}
                    />
                    <Badge variant={item.visible ? "default" : "secondary"}>
                      {item.visible ? "Visible" : "Hidden"}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteItem(item.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
          </div>

          {/* Add New Item */}
          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Add New Navigation Item</h4>
            <div className="flex gap-4">
              <Input
                placeholder="Menu name (e.g., Services)"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              />
              <Input
                placeholder="Path (e.g., /services)"
                value={newItem.href}
                onChange={(e) => setNewItem({ ...newItem, href: e.target.value })}
              />
              <Button onClick={handleAddItem} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Item
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
