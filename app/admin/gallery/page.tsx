"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Upload, Edit, Trash2, ImageIcon } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"
import { supabase } from "@/lib/supabase/client"

interface GalleryImage {
  id: string
  title: string
  description: string | null
  image_url: string
  alt_text: string | null
  category: string
  is_featured: boolean
  display_order: number
  created_at: string
}

export default function AdminGalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null)
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    alt_text: "",
    category: "general",
    is_featured: false,
    display_order: 0,
  })

  

  useEffect(() => {
    fetchImages()
  }, [])

  const fetchImages = async () => {
    try {
      const { data, error } = await supabase
        .from("gallery_images")
        .select("id, title, description, image_url, alt_text, category, is_featured, display_order, created_at")
        .order("created_at", { ascending: false })

      if (error) throw error
      console.log("Fetched images:", data)
      setImages(data || [])
    } catch (err) {
      console.error("Error fetching images:", err)
      toast.error("Failed to fetch images")
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onload = (e) => setImagePreview(e.target?.result as string)
      reader.readAsDataURL(file)
    } else {
      toast.error("Please select a valid image file")
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onload = (e) => setImagePreview(e.target?.result as string)
      reader.readAsDataURL(file)
    } else {
      toast.error("Please select a valid image file")
    }
  }

  const handleDragOver = (e: React.DragEvent) => e.preventDefault()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)

    try {
      if (editingImage) {
        const { error } = await supabase.from("gallery_images").update({ ...formData }).eq("id", editingImage.id)
        if (error) throw error
        toast.success("Image updated successfully")
      } else {
        const imageUrl = imagePreview || "/gallery-placeholder.png"
        const { data, error } = await supabase
          .from("gallery_images")
          .insert([{ ...formData, image_url: imageUrl }])
          .select()

        if (error) throw error
        console.log("Inserted row:", data)
        toast.success("Image added successfully")
      }

      setIsDialogOpen(false)
      setEditingImage(null)
      resetForm()
      fetchImages()
    } catch (error) {
      console.error("Error saving image:", error)
      toast.error("Failed to save image")
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return
    try {
      await supabase.from("gallery_images").delete().eq("id", id)
      setImages(images.filter((img) => img.id !== id))
      toast.success("Image deleted successfully")
    } catch (error) {
      console.error("Error deleting image:", error)
      toast.error("Failed to delete image")
    }
  }

  const handleEdit = (image: GalleryImage) => {
    setEditingImage(image)
    setFormData({
      title: image.title,
      description: image.description || "",
      alt_text: image.alt_text || "",
      category: image.category,
      is_featured: image.is_featured,
      display_order: image.display_order,
    })
    setIsDialogOpen(true)
  }

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      alt_text: "",
      category: "general",
      is_featured: false,
      display_order: 0,
    })
    setSelectedFile(null)
    setImagePreview(null)
  }

  const openNewDialog = () => {
    setEditingImage(null)
    resetForm()
    setIsDialogOpen(true)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gallery Management</h1>
          <p className="text-muted-foreground">Manage gallery images and media</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewDialog}>
              <Plus className="w-4 h-4 mr-2" />
              Add Image
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingImage ? "Edit Image" : "Add New Image"}</DialogTitle>
            </DialogHeader>
            {/* full form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="projects">Projects</SelectItem>
                      <SelectItem value="events">Events</SelectItem>
                      <SelectItem value="volunteers">Volunteers</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="health">Health</SelectItem>
                      <SelectItem value="water">Water</SelectItem>
                      <SelectItem value="relief">Relief</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} />
              </div>

              <div>
                <Label htmlFor="alt_text">Alt Text</Label>
                <Input id="alt_text" value={formData.alt_text} onChange={(e) => setFormData({ ...formData, alt_text: e.target.value })} placeholder="Describe the image for accessibility" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Switch id="is_featured" checked={formData.is_featured} onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })} />
                  <Label htmlFor="is_featured">Featured Image</Label>
                </div>
                <div>
                  <Label htmlFor="display_order">Display Order</Label>
                  <Input id="display_order" type="number" value={formData.display_order} onChange={(e) => setFormData({ ...formData, display_order: Number.parseInt(e.target.value) || 0 })} />
                </div>
              </div>

              {!editingImage && (
                <div>
                  <Label htmlFor="image">Image Upload</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors" onDrop={handleDrop} onDragOver={handleDragOver}>
                    <input type="file" id="image-upload" accept="image/*" onChange={handleFileSelect} className="hidden" />
                    {imagePreview ? (
                      <div className="space-y-4">
                        <div className="relative w-full h-32 mx-auto">
                          <Image src={imagePreview && imagePreview.trim() !== "" ? imagePreview : "/placeholder.svg"} alt="Preview" fill className="object-cover rounded-lg" />
                        </div>
                        <p className="text-sm text-muted-foreground">{selectedFile?.name}</p>
                        <Button type="button" variant="outline" size="sm" onClick={() => { setSelectedFile(null); setImagePreview(null) }}>
                          Remove Image
                        </Button>
                      </div>
                    ) : (
                      <div>
                        <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground mb-2">Drag and drop an image here, or click to select</p>
                        <Button type="button" variant="outline" size="sm" onClick={() => document.getElementById("image-upload")?.click()}>
                          Choose File
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={uploading}>{uploading ? "Saving..." : editingImage ? "Update" : "Add Image"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* ✅ single gallery grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.length > 0 ? (
          images.map((img) => (
            <Card key={img.id} className="overflow-hidden">
              <CardContent>
                <img src={img.image_url} alt={img.alt_text || img.title} className="w-full h-48 object-cover rounded-md mb-3" />
                <h3 className="font-semibold">{img.title}</h3>
                <p className="text-sm text-muted-foreground">{img.description}</p>
                <div className="flex justify-between mt-2">
                  <Badge variant="outline">{img.category}</Badge>
                  {img.is_featured && <Badge variant="default">Featured</Badge>}
                </div>
              </CardContent>
              <CardHeader className="pb-2">
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(img)}>
                    <Edit className="w-3 h-3" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleDelete(img.id)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardHeader>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <ImageIcon className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Images Yet</h3>
              <p className="text-muted-foreground text-center mb-4">Start building your gallery by adding your first image.</p>
              <Button onClick={openNewDialog}>
                <Plus className="w-4 h-4 mr-2" />
                Add First Image
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
